import type { QuestionImage } from "../core/types";
import { sleep } from "./async";

/** 采集元素内的题目图片（跳过装饰性小图标，URL 绝对化） */
export function collectElementImages(
  root: ParentNode | null,
  label: string,
  seen: Set<string> = new Set(),
): QuestionImage[] {
  if (!root) return [];
  const doc = "ownerDocument" in root ? (root as Node).ownerDocument : null;
  const base = doc?.baseURI || doc?.URL || "";
  const images: QuestionImage[] = [];
  for (const img of queryAll<HTMLImageElement>(root, ["img"])) {
    const raw = (img.getAttribute("src") || img.getAttribute("data-src") || "").trim();
    if (!raw) continue;
    const width = Number(img.getAttribute("width") || 0);
    const height = Number(img.getAttribute("height") || 0);
    if ((width > 0 && width < 20) || (height > 0 && height < 20)) continue;
    let url = raw;
    if (!url.startsWith("data:") && base) {
      try {
        url = new URL(url, base).href;
      } catch {
        /* keep raw */
      }
    }
    if (seen.has(url)) continue;
    seen.add(url);
    images.push({ label, url });
  }
  return images;
}

export function queryFirst<T extends Element = HTMLElement>(
  root: ParentNode,
  selectors: readonly string[],
): T | null {
  for (const selector of selectors) {
    try {
      const element = root.querySelector<T>(selector);
      if (element) return element;
    } catch {
      /* invalid selector: skip */
    }
  }
  return null;
}

export function queryAll<T extends Element = HTMLElement>(
  root: ParentNode,
  selectors: readonly string[],
): T[] {
  const seen = new Set<Element>();
  const result: T[] = [];
  for (const selector of selectors) {
    try {
      for (const element of root.querySelectorAll<T>(selector)) {
        if (!seen.has(element)) {
          seen.add(element);
          result.push(element);
        }
      }
    } catch {
      /* invalid selector: skip */
    }
  }
  return result;
}

export function textOf(element: Element | null | undefined): string {
  if (!element) return "";
  const raw = (element as HTMLElement).innerText ?? element.textContent ?? "";
  return raw.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function isVisible(element: Element | null | undefined): boolean {
  if (!element) return false;
  const el = element as HTMLElement;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0 && el.offsetParent === null) {
    // jsdom 的布局信息不可靠；只要在文档里就认为是可见的
    return document.body.contains(el);
  }
  return true;
}

export function setNativeValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string,
): void {
  const proto =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) {
    setter.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

export function clickElement(element: Element | null | undefined): boolean {
  if (!element) return false;
  const el = element as HTMLElement;
  try {
    el.scrollIntoView?.({ block: "center", inline: "nearest" });
  } catch {
    /* ignore */
  }
  try {
    if (typeof el.click === "function") {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }
    return true;
  } catch {
    return false;
  }
}

export function clickInputLabel(input: HTMLInputElement, container?: Element | null): boolean {
  if (input.checked) return true;
  // 只点与该 input 实际关联的 label；直接取 container 内第一个 label 会误点其他选项
  const label =
    Array.from(input.labels ?? []).find((item) => !container || container.contains(item)) ?? null;
  if (label) {
    clickElement(label);
    if (input.checked) return true;
  }
  return clickElement(input);
}

export async function waitFor(
  predicate: () => boolean,
  timeoutMs = 5000,
  intervalMs = 100,
): Promise<boolean> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      if (predicate()) return true;
    } catch {
      /* ignore */
    }
    await sleep(intervalMs);
  }
  return false;
}

export function isChecked(input: HTMLInputElement): boolean {
  return input.checked;
}

export function formatFrameId(): string {
  if (window.top === window) return "top";
  const random = Math.random().toString(36).slice(2, 8);
  return `frame-${random}`;
}
