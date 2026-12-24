import { getLocale, t, type MessageKey } from "@/core/i18n";
import { gmGet, gmSet } from "@/core/gm";

export type TabId = "home" | "solve" | "bank" | "settings";

const TAB_KEY: Record<TabId, MessageKey> = {
  home: "tab.home",
  solve: "tab.solve",
  bank: "tab.bank",
  settings: "tab.settings",
};

export const TABS: Array<{ id: TabId }> = [
  { id: "home" },
  { id: "solve" },
  { id: "bank" },
  { id: "settings" },
];

export function tabLabel(id: TabId): string {
  return t(TAB_KEY[id]);
}

/** 标签位置持久化：GM 存储跨子域共享，sessionStorage 作为无 GM 环境的兜底 */
const TAB_KEY_STORAGE = "study-helper.ui.tab";
const SESSION_TAB_KEY = "study-helper:tab";
const SESSION_SCROLL_KEY = "study-helper:scroll";

function isTabId(value: unknown): value is TabId {
  return TABS.some((item) => item.id === value);
}

function sessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function sessionSet(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

/**
 * 读取上次所在标签。
 * 页面刷新/换题后脚本会重新挂载，靠这里回到原来的位置，而不是每次跳回主页。
 */
export function readInitialTab(): TabId {
  const stored = gmGet<string | null>(TAB_KEY_STORAGE, null) ?? sessionGet(SESSION_TAB_KEY);
  if (isTabId(stored)) return stored;
  const hash = window.location.hash.replace(/^#/, "").trim().toLowerCase();
  return isTabId(hash) ? hash : "home";
}

export function persistTab(tab: TabId): void {
  gmSet(TAB_KEY_STORAGE, tab);
  sessionSet(SESSION_TAB_KEY, tab);
}

/** 面板内容滚动位置（仅同源刷新场景，低成本存 sessionStorage） */
export function readPanelScroll(): number {
  const raw = sessionGet(SESSION_SCROLL_KEY);
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function persistPanelScroll(scrollTop: number): void {
  sessionSet(SESSION_SCROLL_KEY, String(Math.max(0, Math.floor(scrollTop))));
}

export function downloadText(filename: string, text: string, mime = "application/json"): void {
  try {
    const blob = new Blob([text], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    /* ignore */
  }
}

export function formatDateTime(ts: number | null): string {
  if (!ts) return t("common.never");
  return new Date(ts).toLocaleString(getLocale(), {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
