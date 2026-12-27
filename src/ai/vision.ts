/**
 * 读取题干/选项中的页面图片，转成可直接发给多模态模型的数据 URL。
 *
 * - data:image 直接使用；其他地址通过 GM_xmlhttpRequest（或 fetch）跨域读取
 * - 在浏览器可用时用 canvas 缩放到最大边 1024，控制请求体积
 * - 任何失败只返回 null，不影响纯文本题目继续作答
 */

import { gmRequest } from "../core/gm";
import { logger } from "../core/logger";
import type { Question, QuestionImage } from "../core/types";

const MAX_IMAGE_EDGE = 1024;
const IMAGE_TIMEOUT_MS = 15000;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

function mimeOf(url: string, fallback?: string): string {
  const inline = /^data:(image\/[a-z0-9.+-]+)/i.exec(url);
  if (inline) return inline[1];
  if (fallback && /^image\//i.test(fallback)) return fallback.split(";")[0].trim();
  const path = url.split(/[?#]/)[0];
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "gif") return "image/gif";
  if (ext === "webp") return "image/webp";
  if (ext === "bmp") return "image/bmp";
  return "image/jpeg";
}

async function compressDataUrl(dataUrl: string): Promise<string> {
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("图片解码超时")), 3000);
      img.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error("图片解码失败"));
      };
      img.src = dataUrl;
    });
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) return dataUrl;
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    const isPng = /^data:image\/png/i.test(dataUrl);
    const compressed = canvas.toDataURL(isPng ? "image/png" : "image/jpeg", 0.82);
    return compressed.length < dataUrl.length && compressed.startsWith("data:image/")
      ? compressed
      : dataUrl;
  } catch {
    return dataUrl;
  }
}

/** 把单张图片地址转成 data URL；失败返回 null */
export async function loadImageDataUrl(url: string): Promise<string | null> {
  const raw = String(url ?? "").trim();
  if (!raw) return null;
  try {
    let dataUrl = raw;
    if (!/^data:image\//i.test(raw)) {
      const response = await gmRequest({
        url: raw,
        method: "GET",
        responseType: "arraybuffer",
        timeoutMs: IMAGE_TIMEOUT_MS,
      });
      if (response.status < 200 || response.status >= 300 || !response.response?.byteLength) {
        logger.debug("vision", "图片读取失败", { status: response.status });
        return null;
      }
      const mime = mimeOf(raw, response.contentType);
      dataUrl = `data:${mime};base64,${arrayBufferToBase64(response.response)}`;
    }
    return await compressDataUrl(dataUrl);
  } catch (error) {
    logger.debug("vision", "图片读取异常", { message: String(error) });
    return null;
  }
}

/** 读取题目所有图片（题干 + 选项），失败的图片直接忽略 */
export async function resolveQuestionImages(question: Question): Promise<QuestionImage[]> {
  const images = question.images ?? [];
  if (!images.length) return [];
  const resolved = await Promise.all(
    images.map(async (image) => {
      const url = await loadImageDataUrl(image.url);
      return url ? { label: image.label, url } : null;
    }),
  );
  return resolved.filter((item): item is QuestionImage => Boolean(item));
}
