import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AiSettings } from "../../src/core/settings";
import type { Question } from "../../src/core/types";
import type { ChatMessage } from "../../src/ai";
import { buildRepairMessages, buildSolveMessages, solveWithAi } from "../../src/ai";
import { loadImageDataUrl } from "../../src/ai/vision";
import { solveQuestions } from "../../src/solver";
import { makeSettings, makeQuestion } from "./fixtures";

function imageQuestion(id: string, images: Array<{ label: string; url: string }>): Question {
  return makeQuestion({
    id,
    stem: "根据图示作答",
    type: "single",
    options: [
      { key: "A", text: "甲" },
      { key: "B", text: "乙" },
    ],
    hasImage: true,
    images,
  });
}

beforeEach(() => {
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = 10;
      naturalHeight = 10;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    },
  );
  vi.spyOn(document, "createElement").mockImplementation(
    () => ({ getContext: () => null }) as unknown as HTMLCanvasElement,
  );
});

afterEach(() => {
  delete (globalThis as Record<string, unknown>).GM_xmlhttpRequest;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("图片读取", () => {
  it("data:image 直接返回，不发起请求", async () => {
    const gm = vi.fn();
    (globalThis as Record<string, unknown>).GM_xmlhttpRequest = gm;
    const dataUrl = "data:image/png;base64,iVBORw0KGgo=";
    expect(await loadImageDataUrl(dataUrl)).toBe(dataUrl);
    expect(gm).not.toHaveBeenCalled();
  });

  it("远程图片通过 GM_xmlhttpRequest 读取并转成 data URL", async () => {
    const bytes = new Uint8Array([137, 80, 78, 71]);
    const calls: Array<Record<string, unknown>> = [];
    (globalThis as Record<string, unknown>).GM_xmlhttpRequest = (details: Record<string, unknown>) => {
      calls.push(details);
      (details.onload as (res: unknown) => void)({
        status: 200,
        response: bytes.buffer,
        responseHeaders: "content-type: image/png",
      });
      return {};
    };
    const result = await loadImageDataUrl("https://cdn.example.com/stem.png");
    expect(result).toBe("data:image/png;base64,iVBORw==");
    expect(calls[0].responseType).toBe("arraybuffer");
    expect(calls[0].url).toBe("https://cdn.example.com/stem.png");
  });

  it("图片读取失败返回 null，不抛异常", async () => {
    (globalThis as Record<string, unknown>).GM_xmlhttpRequest = (details: Record<string, unknown>) => {
      (details.onload as (res: unknown) => void)({ status: 404 });
      return {};
    };
    expect(await loadImageDataUrl("https://cdn.example.com/missing.png")).toBeNull();
  });
});

describe("多模态消息", () => {
  it("纯文本题保持字符串 content", () => {
    const messages = buildSolveMessages([
      makeQuestion({ id: "q1", stem: "纯文本题干", hasImage: false }),
    ]);
    expect(typeof messages[1].content).toBe("string");
  });

  it("带图题追加带标签的 image_url 内容块，修复重试同样带图", () => {
    const question = imageQuestion("q1", [
      { label: "题干", url: "data:image/png;base64,AAA" },
      { label: "选项 A", url: "data:image/png;base64,BBB" },
    ]);
    const solve = buildSolveMessages([question]);
    const content = solve[1].content;
    expect(Array.isArray(content)).toBe(true);
    expect(content).toContainEqual({ type: "text", text: "题目 q1 · 题干：" });
    expect(content).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAA" },
    });
    expect(content).toContainEqual({ type: "text", text: "题目 q1 · 选项 A：" });
    expect(content).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,BBB" },
    });

    const repair = buildRepairMessages([question], "bad json");
    expect(Array.isArray(repair[1].content)).toBe(true);
  });

  it("solveWithAi 读取图片后随请求发出", async () => {
    const question = imageQuestion("q1", [{ label: "题干", url: "data:image/png;base64,AAA" }]);
    (globalThis as Record<string, unknown>).GM_xmlhttpRequest = (details: Record<string, unknown>) => {
      (details.onload as (res: unknown) => void)({ status: 404 });
      return {};
    };
    const chatCompletion = vi.fn(
      async (_settings: AiSettings, _messages: ChatMessage[]) => ({
        text: '{"answers":[{"id":"q1","answer":["A"],"confidence":0.9}]}',
        model: "vision-model",
        latencyMs: 1,
      }),
    );
    const settings = { ...makeSettings().ai, enabled: true, apiKey: "sk-test", vision: true };
    const results = await solveWithAi([question], settings, { deps: { chatCompletion } });

    expect(results.get("q1")?.answer).toMatchObject({ kind: "choice", keys: ["A"] });
    const content = chatCompletion.mock.calls[0][1][1].content;
    expect(content).toContainEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAA" },
    });
  });
});

describe("含图题解题流程", () => {
  it("未开启图片识别时标记待人工处理", async () => {
    const settings = makeSettings((s) => {
      s.ai.enabled = true;
      s.ai.vision = false;
    });
    const results = await solveQuestions([imageQuestion("q1", [{ label: "题干", url: "data:image/png;base64,AAA" }])], {
      settings,
      deps: {
        getCachedSolve: vi.fn(async () => null),
        searchBank: vi.fn(async () => null),
        solveWithAi: vi.fn(async () => new Map()),
      },
    });
    expect(results[0].status).toBe("pending");
    expect(results[0].explanation).toContain("图片识别");
  });

  it("开启图片识别后直接交给 AI，不走题库", async () => {
    const settings = makeSettings((s) => {
      s.ai.enabled = true;
      s.ai.vision = true;
    });
    const searchBank = vi.fn(async () => null);
    const solveWithAi = vi.fn(async () =>
      new Map([
        [
          "q1",
          {
            questionId: "q1",
            answer: { kind: "choice" as const, keys: ["A"] },
            confidence: 0.95,
            source: "ai" as const,
            status: "solved" as const,
            latencyMs: 1,
          },
        ],
      ]),
    );
    const results = await solveQuestions([imageQuestion("q1", [{ label: "题干", url: "data:image/png;base64,AAA" }])], {
      settings,
      deps: {
        getCachedSolve: vi.fn(async () => null),
        searchBank,
        solveWithAi,
      },
    });
    expect(searchBank).not.toHaveBeenCalled();
    expect(results[0].status).toBe("solved");
    expect(results[0].answer).toMatchObject({ kind: "choice", keys: ["A"] });
  });
});
