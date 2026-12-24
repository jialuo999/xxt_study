/**
 * 学习通人机验证 / 【9010】操作异常识别。
 *
 * 只读取“可见的 light DOM”文本与输入框：
 * - 不读取 <script>/<style>/<template> 里的模板字符串（学习通常见登录/验证码模板，
 *   其中可能出现“请输入验证码”，这是旧版本误报的来源）；
 * - 不读取 display:none / visibility:hidden / aria-hidden 的隐藏弹层；
 * - 不读取 Shadow DOM 中的面板 UI。
 *
 * 脚本不识别、不绕过验证码；识别到之后只负责暂停自动流程并提示用户手动处理。
 * 另外识别「人脸监考版考试容器页」：参考 ocsjs/ocsjs 5.11.0，该页只是嵌套人脸
 * iframe，真正答题在整卷预览页；在容器页运行会造成双重触发与误跳预览。
 */

import { EXAM_FACE_MONITOR_PATTERN } from "./selectors";

export interface VerificationChallenge {
  detected: boolean;
  message: string;
  /** 命中特征，仅用于日志排查 */
  reason?: "9010" | "captcha-prompt" | "abnormal-captcha" | "face-exam";
}

const MAX_TEXT_LENGTH = 20000;

const CAPTCHA_INPUT_SELECTOR = [
  'input[placeholder*="验证码"]',
  'input[name*="captcha" i]',
  'input[id*="captcha" i]',
].join(", ");

const CAPTCHA_IMAGE_SELECTOR = [
  'img[src*="captcha" i]',
  'img[id*="captcha" i]',
  "#captchaImg",
  ".captcha img",
].join(", ");

export function detectVerificationChallenge(doc: Document): VerificationChallenge {
  try {
    const body = doc.body;
    if (!body) return { detected: false, message: "" };

    // 人脸监考版考试容器页：优先于验证码检测，直接暂停自动流程。
    if (isFaceExamMonitor(doc)) {
      return {
        detected: true,
        message: "检测到人脸监考版考试容器页，脚本不会在此页自动答题；请在整卷预览页手动操作",
        reason: "face-exam",
      };
    }

    const text = readVisibleText(doc);
    const title = doc.title ?? "";
    const has9010 = /【\s*9010\s*】/.test(text) || /【\s*9010\s*】/.test(title);
    const hasAbnormal = /操作异常/.test(text) || /操作异常/.test(title);
    const hasCaptchaPrompt = /请输入图片中的验证码|请输入验证码|输入验证码/.test(text);
    const mentionsCaptcha = /验证码/.test(text);
    const hasCaptchaInput = hasVisibleElement(doc, CAPTCHA_INPUT_SELECTOR);
    const hasCaptchaImage = hasVisibleElement(doc, CAPTCHA_IMAGE_SELECTOR);
    const hasCaptchaWidget = hasCaptchaInput || hasCaptchaImage;

    // 9010 是强特征；其余情况必须同时看到可见的验证码输入框/图片，
    // 避免把隐藏弹层或脚本模板里的“验证码”文案当成真实验证页。
    const detected =
      has9010 || ((hasCaptchaPrompt || (hasAbnormal && mentionsCaptcha)) && hasCaptchaWidget);

    if (!detected) return { detected: false, message: "" };
    return {
      detected: true,
      message: has9010
        ? "平台返回【9010】操作异常，需要手动输入图片验证码"
        : "平台要求人机验证，需要手动输入图片验证码",
      reason: has9010 ? "9010" : hasCaptchaPrompt ? "captcha-prompt" : "abnormal-captcha",
    };
  } catch {
    return { detected: false, message: "" };
  }
}

/** 人脸监考版考试容器页（/exam-ans/mooc2/exam/webmonitor） */
function isFaceExamMonitor(doc: Document): boolean {
  try {
    const href = doc.location?.pathname ?? new URL(doc.URL ?? "").pathname;
    return EXAM_FACE_MONITOR_PATTERN.test(href);
  } catch {
    return /(?:^|\/)exam\/webmonitor(?:\/|$)/i.test(doc.URL ?? "");
  }
}

function hasVisibleElement(doc: Document, selector: string): boolean {
  try {
    return Array.from(doc.querySelectorAll<HTMLElement>(selector)).some((element) =>
      isVisible(element),
    );
  } catch {
    return false;
  }
}

function isVisible(element: Element): boolean {
  try {
    let current: Element | null = element;
    while (current) {
      if (current.hasAttribute("hidden")) return false;
      if (current.getAttribute("aria-hidden") === "true") return false;
      const inline = (current as HTMLElement).style;
      if (
        inline &&
        (inline.display === "none" || inline.visibility === "hidden" || inline.opacity === "0")
      ) {
        return false;
      }
      const style = current.ownerDocument.defaultView?.getComputedStyle(current);
      if (
        style &&
        (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")
      ) {
        return false;
      }
      current = current.parentElement;
    }
    return true;
  } catch {
    return false;
  }
}

function readVisibleText(doc: Document): string {
  const body = doc.body;
  if (!body) return "";
  try {
    // 浏览器里 innerText 只包含渲染出来的文本，天然排除隐藏元素、script/style 和 Shadow DOM
    const inner = body.innerText;
    if (typeof inner === "string" && inner.trim()) {
      return inner.replace(/\s+/g, " ").slice(0, MAX_TEXT_LENGTH);
    }
  } catch {
    /* 回退到 light DOM 遍历 */
  }
  return readLightDomText(doc, body);
}

/** jsdom 等没有布局的环境回退：遍历 light DOM，跳过脚本/样式/隐藏元素 */
function readLightDomText(doc: Document, body: HTMLElement): string {
  const parts: string[] = [];
  let size = 0;
  try {
    const walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEMPLATE" || tag === "NOSCRIPT") continue;
      if (!isVisible(parent)) continue;
      const value = node.nodeValue?.replace(/\s+/g, " ").trim();
      if (!value) continue;
      parts.push(value);
      size += value.length;
      if (size >= MAX_TEXT_LENGTH) break;
    }
  } catch {
    return (body.textContent ?? "").slice(0, MAX_TEXT_LENGTH);
  }
  return parts.join(" ");
}
