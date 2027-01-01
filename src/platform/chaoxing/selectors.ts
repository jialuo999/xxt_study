/**
 * 学习通（Chaoxing）选择器候选集。
 *
 * 选择器思路参考 https://github.com/CodFrm/cxmooc-tools （MIT License），
 * 本项目为独立实现，未复制其源码；候选数组顺序即优先级，每个选择器都会做
 * 独立的 try/catch，避免某个选择器失效影响整体采集。
 */

/**
 * 学习通/超星官方域名后缀。
 * 参考 ocsjs/ocsjs 5.11.0 的 CXProject.domains（2026-12 新增 xuexitong.com，
 * 2026 年另有 xuexi365.com），本项目只取与学习通相关的三个官方域。
 */
export const CHAIXING_HOST_SUFFIXES = ["chaoxing.com", "xuexitong.com", "xuexi365.com"] as const;

/** 主域（保留单值常量，兼容既有调用） */
export const CHAIXING_HOST_SUFFIX = CHAIXING_HOST_SUFFIXES[0];

/**
 * 人脸监考版考试容器页：/exam-ans/mooc2/exam/webmonitor。
 * 参考 ocsjs/ocsjs 5.11.0：该页面只是嵌套了人脸 iframe，真正答题在整卷预览页；
 * 在容器页运行答题会造成双重触发与误跳整卷预览。
 */
export const EXAM_FACE_MONITOR_PATTERN = /\/exam\/webmonitor(?:\/|$)/i;

/** 整卷预览（考试实际答题页） */
export const EXAM_PREVIEW_PATTERN = /\/exam\/preview(?:\/|$)/i;

/** 题目容器候选（合并选择器，保证返回顺序为文档顺序） */
export const QUESTION_CONTAINER_SELECTOR = ".TiMu, .questionLi, [data-questionid]";

/** 题目容器候选（逐条兜底，合并选择器失效时使用） */
export const QUESTION_CONTAINER_SELECTORS = [".TiMu", ".questionLi", "[data-questionid]"] as const;

/** 题干候选 */
export const STEM_SELECTORS = [
  ".Zy_TItle > .clearfix",
  ".Zy_TItle .clearfix",
  ".Cy_TItle .clearfix",
  ".mark_name",
  ".qtContent",
] as const;

/** 题型标签候选（这些元素的文本通常就是【单选题】之类） */
export const TYPE_LABEL_SELECTORS = [".mark_name", ".question-type", ".type_txt", ".newZy_TItle"] as const;

/** 标题行候选（题型标签可能内嵌在【】中） */
export const TITLE_SELECTORS = [".Zy_TItle", ".Cy_TItle", ".qtContent"] as const;

/** 选项行候选（无原生 input 的文本型选项） */
export const OPTION_SELECTORS = [
  ".Zy_ulTk li",
  ".clearfix > ul li",
  "ul li",
  ".answerBg",
  ".answer_p",
  "label",
] as const;

/** 选项内部的原生 input 候选 */
export const OPTION_INPUT_SELECTORS = ["input[type='radio']", "input[type='checkbox']"] as const;

/** 选项行宿主（用于从 input 反查整行元素） */
export const OPTION_HOLDER_SELECTOR = "li, label, .answerBg, .answer_p, .answer, .option, .clearfix";

/** 填空输入框候选 */
export const BLANK_SELECTORS = [
  ".XztiHover1 input",
  ".XztiHover1 textarea",
  "input.inp",
  "input[type='text']",
  "textarea",
  ".blank input",
  ".blank textarea",
  "input:not([type])",
] as const;

/** 简答/富文本输入候选 */
export const TEXT_INPUT_SELECTORS = [
  ".edui_body [contenteditable='true']",
  "[contenteditable='true']",
  "[contenteditable='']",
  ".ql-editor",
] as const;

/** 提交按钮候选（#tempsave 在部分版本是“暂存”，放到最后，避免误点） */
export const SUBMIT_BUTTON_SELECTORS = [
  ".Btn_blue_1",
  ".bluebtn",
  ".completeBtn",
  "#submitbtn",
  ".subBnt",
  "button[type='submit']",
  "input[type='submit']",
  "#tempsave",
] as const;

/** 提交按钮文本关键字（按优先级） */
export const SUBMIT_TEXT_KEYWORDS = [
  "提交作业",
  "提交答案",
  "交卷",
  "保存并提交",
  "提交试卷",
  "提交",
] as const;

/** 提交后结果文本关键字 */
export const RESULT_TEXT_KEYWORDS = ["提交成功", "交卷成功", "成绩", "已完成", "已提交"] as const;

/** 提交后平台二次确认弹窗容器候选（学习通 xubox / layui / 通用弹窗） */
export const SUBMIT_CONFIRM_DIALOG_SELECTORS = [
  '[role="dialog"]',
  ".xubox_layer",
  ".xubox_main",
  ".layui-layer",
  '[class*="xubox"]',
  ".modal",
  ".dialog",
  ".popup",
  ".ant-modal",
  ".el-dialog",
  '[class*="confirm"]',
] as const;

/** 二次确认弹窗内的确定按钮候选 */
export const SUBMIT_CONFIRM_BUTTON_SELECTORS = [
  ".xubox_yes",
  ".layui-layer-btn0",
  "button",
  "a",
  '[role="button"]',
  "input[type='button']",
  "input[type='submit']",
] as const;

/** 二次确认弹窗的确定按钮文本（精确匹配，避免误点“提交作业”等主按钮） */
export const SUBMIT_CONFIRM_TEXT_KEYWORDS = [
  "确定",
  "确认",
  "是",
  "确认提交",
  "提交",
  "交卷",
] as const;

/** 题目容器标记：弹窗命中这些时不视为确认弹窗 */
export const SUBMIT_CONFIRM_EXCLUDE_SELECTOR = ".TiMu, [data-questionid], .question-item";

/** 确认弹窗文本特征 */
export const SUBMIT_CONFIRM_CONTEXT_PATTERN = /确认提交|是否提交|确认.*提交|提交.*确认/;
export const SUBMIT_CONFIRM_CANCEL_PATTERN = /取消|关闭/;

/** 下一节/下一章导航候选 */
export const NEXT_SELECTORS = [
  "#prevNextFocusNext",
  ".orientationright",
  ".nextChapter",
  "span.currents ~ span",
  ".prev_next.next",
  ".nextBtn",
  "#next",
] as const;

/** 下一节文本关键字 */
export const NEXT_TEXT_KEYWORDS = ["下一节", "下一章", "下一页", "下一题"] as const;

/** 视频元素候选 */
export const VIDEO_SELECTORS = ["#video_html5_api", "video"] as const;

/** 章节页 iframe 候选 */
export const CHAPTER_IFRAME_SELECTORS = ["#iframe", "iframe#iframe", ".chapter iframe"] as const;

/** 知识卡片标记 */
export const CARDS_MARKERS = [".knowledge-card", ".card_list", ".cardItem", "[data-card]", "#knowledge"] as const;

/** 章节页标记（DOM 兜底） */
export const CHAPTER_MARKERS = ["#prevNextFocusNext", ".orientationright", ".nextChapter", "#chapterList"] as const;

/** 页面路由规则：URL 命中即判定页面类型 */
export interface RouteRule {
  kind: "chapter" | "cards" | "video" | "homework" | "exam";
  pattern: RegExp;
  reason: string;
}

export const ROUTE_RULES: readonly RouteRule[] = [
  {
    kind: "video",
    pattern: /\/ananas\/modules\/video\//i,
    reason: "URL 命中视频模块 /ananas/modules/video/",
  },
  {
    kind: "cards",
    pattern: /\/knowledge\/cards/i,
    reason: "URL 命中知识卡片 /knowledge/cards",
  },
  {
    kind: "chapter",
    pattern: /\/mycourse\/studentstudy/i,
    reason: "URL 命中章节学习 /mycourse/studentstudy",
  },
  {
    kind: "exam",
    pattern:
      /\/exam-ans\/exam\/test\/|reVersionTestStartNew|reVersionPaperMarkContentNew|\/exam\/test\/|\/mooc2\/exam\/preview|\/exam\/preview/i,
    reason: "URL 命中考试路由 /exam-ans/exam/test/ 或整卷预览 /exam/preview",
  },
  {
    kind: "homework",
    pattern: /\/work\/doHomeWorkNew|\/work\/selectWorkQuestionYiPiYue|\/mooc2\/work\/dowork/i,
    reason: "URL 命中作业路由 /work/doHomeWorkNew",
  },
];

/** 章节测验 URL 特征（学习通章节测验常复用作业路由，需要配合标题判断） */
export const QUIZ_URL_PATTERN = /quiz|chapterquiz|chapter-quiz/i;

/** 章节测验标题特征 */
export const QUIZ_TITLE_PATTERN = /章节测验|单元测验|随堂测验/;
