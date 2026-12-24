[← 返回 README](README.zh-CN.md) | [English](ADVANCED.md) | **简体中文**

# 高级与开发文档

以下内容**全部是可选的**。普通用户只看 [README](README.zh-CN.md) 就够了。

---

## 1. 值得了解的设置项

| 位置 | 设置 | 说明 |
| --- | --- | --- |
| 答题 → 答题设置 | 模式 | `提示` / `填入` / `填入并复核`；考试页默认禁用 |
| 答题 → 答题设置 | 自动答题 / 自动翻页 | 扫描后执行，受多标签页会话锁约束 |
| 答题 → AI 接口 | 接口地址、Key、模型、提示词 | 自备 OpenAI 兼容端点，项目不内置任何 Key |
| 题库 → 题库设置 | 模糊阈值 | 默认 `0.78`；只按**题干内容**算相似度 |
| 题库 → 题库设置 | 远程题库 | 见 §3 |
| 设置 | 语言、主题、板块展开状态 | 中文 / English，默认跟随浏览器语言 |

标签页与面板滚动位置会用 `GM_getValue`/`GM_setValue` + `sessionStorage` 持久化，所以点「下一题」刷新后能回到原来的位置。

界面里的常显小字已清除，悬停 **ⓘ** 图标即可看到同样的提示。

---

## 2. 匹配与填答机制

- **题库身份**：`questionHash(题型, 归一化题干)`，故意不含选项，所以选项乱序 / 改写仍能命中。
- **模糊检索**：只用题干的 `preparedTextSimilarity`，不再用选项集合 Jaccard 加权。
- **填答时重新定位题目**：`id → 归一化题干 → 题干相似度 ≥ 0.82 → index 兜底`。
- **填答安全守卫**：跳过人脸监考版考试容器页（`/exam-ans/mooc2/exam/webmonitor`）与只读整卷预览页；含 `a[href]` 的选项行一律不点击；填答期间 URL 变化立即停止。
- **只支持 CSV**：导入/导出均为 UTF-8 `.csv`，不再接受 JSON / TSV / TXT / XLSX。示例见 [`examples/questions.sample.csv`](examples/questions.sample.csv)。

### 用户脚本头部

`vite-plugin-monkey` 生成 `dist/study-helper.user.js`：

```
@match       *://*.chaoxing.com/*
@match       *://*.xuexitong.com/*
@match       *://*.xuexi365.com/*
@updateURL   https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js
@downloadURL https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js
@supportURL  https://github.com/jialuo999/xxt_study/issues
@run-at      document-idle
```

`connect: ["*"]` 与 `GM_xmlhttpRequest` 用于 AI / 远程题库请求。跨 frame 消息的 `isTrustedOrigin` 只信任学习通官方后缀和 `.edu.cn`。

---

## 3. 远程题库

在 **题库 → 题库设置** 中启用后，脚本会发送：

```json
{
  "question": "题干",
  "type": "single",
  "options": [{ "key": "A", "text": "选项 1" }]
}
```

期望响应：

```json
{ "answer": ["A"], "confidence": 0.92 }
```

`answerPath` / `confidencePath` 支持点路径（如 `data.answer`）。项目不内置任何第三方题库密钥；请求失败会依次回退到本地题库与 AI。

---

## 4. 支持的页面

| 页面 | 能力 |
| --- | --- |
| `/mycourse/studentstudy` 章节学习 | 自动翻页、恢复 |
| `/knowledge/cards` 知识卡片 | 卡片内翻页、视频等待、任务点跳过已完成 |
| `ananas/modules/video/` 视频 | 等待播放结束 |
| `pan-yz.chaoxing.com/screen/...` 文档预览 | 自动滚动到文末（阅读/文档任务点） |
| `ananas/modules/pdf/`、`/readsvr/` 文档/阅读 | 自动滚动/翻页（能识别到任务点时） |
| `/work/doHomeWorkNew` 等作业页 | 采集、填答、提交 |
| `/exam-ans/exam/test/...` 考试 | 采集/填答/提交（默认禁用） |
| `/exam-ans/mooc2/exam/webmonitor` | 人脸监考容器页，主动跳过 |
| `/mooc2/exam/preview`、`/exam/preview` | 只读预览页，主动跳过 |

字体反爬解码在 `src/platform/chaoxing/font/`。

---

## 5. 接入其他平台（通用适配器）

`@match` 目前只覆盖学习通官方域名。要试验其他平台：

1. 在 `vite.config.ts` 的 `userscript.match` 中加入目标域名（如 `*://*.example.com/*`），重新构建并安装；
2. 面板 **设置 → 高级与通用适配器** 填入选择器 JSON：

```json
{
  "name": "作业",
  "matches": ["example.com"],
  "questionContainer": ".question",
  "stem": ".stem",
  "options": ".option",
  "typeLabel": ".type",
  "nextButton": ".next",
  "submitButton": ".submit"
}
```

3. 保存后刷新。通用适配器是实验性能力，复杂页面仍建议在 `src/platform/` 下实现专用 `PlatformAdapter`。

---

## 6. 开发（npm 只在这里用）

环境要求：Node.js 20+ 与 npm。

```bash
npm install
npm run dev          # Vite 开发服务器 + 用户脚本注入
npm run build        # tsc --noEmit && vite build → dist/study-helper.user.js
npm run typecheck    # 仅 TypeScript 检查
npm test             # 单元 / DOM / 集成测试（vitest run）
npm run test:watch
npm run test:sandbox # 受限 Windows 沙箱内的测试 workaround
npm run build:sandbox
```

用 `file://` 打开 `dev/preview.html` 可查看本地模拟作业页与悬浮面板，不需要真实账号。

### 目录结构

```
src/main.ts                 入口
src/app/                    宿主控制器、agent、启动
src/core/                   类型、设置、i18n、日志、消息
src/platform/chaoxing/      学习通适配器（选择器、题目、填答、提交、翻页、验证）
src/bank/                   CSV 解析、本地题库、远程查询
src/solver/                 解题流水线
src/ui/                     Preact 面板、页面、组件、theme.css
tests/                      单元 / DOM / 集成测试
```

### 发版

`vite.config.ts` 从 `package.json` 读取版本号。构建后把 `dist/study-helper.user.js` 作为同名 asset 上传到 GitHub Release；`@updateURL`/`@downloadURL` 恒指向 `releases/latest/download/`。

### 测试环境排错

受限 / 离线环境下 `rolldown` 可能报 `Cannot find native binding`，临时装对应平台 binding 即可，不改 `package.json`：

```bash
npm install --no-save --no-audit --no-fund \
  --registry=https://registry.npmmirror.com \
  @rolldown/binding-linux-x64-gnu@1.2.15
```

---

## 7. 致谢

MIT 许可，见 [LICENSE](LICENSE)。选择器与页面结构参考 MIT 项目 [CodFrm/cxmooc-tools](https://github.com/CodFrm/cxmooc-tools)。完整出处、许可文本以及 2026-12 对借鉴项目的复核记录见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

**免责声明**：仅供个人学习辅助与自动化效率研究。请勿用于代考、刷课、伪造学习记录或任何违规用途。
