[← Back to README](README.md) | **English** | [简体中文](ADVANCED.zh-CN.md)

# Advanced & Developer Guide

Everything below is **optional**. Normal users only need the [README](README.md).

---

## 1. Panel settings worth knowing

| Section | Setting | Notes |
| --- | --- | --- |
| Answer → Answer settings | Mode | `提示` (hint only) / `填入` (fill) / `填入并复核` (fill + review); exam pages are blocked by default |
| Answer → Answer settings | Auto answer / auto turn page | Runs after each scan; respects the tab/session lock |
| Answer → AI interface | API URL, key, model, prompt | Bring your own OpenAI-compatible endpoint; no key is bundled |
| Question bank → Bank settings | Fuzzy threshold | Default `0.78`; matching uses **question text only** |
| Question bank → Bank settings | Remote question bank | See §3 |
| Settings | Language, theme, section states | Chinese / English, follows browser language by default |

The label tab and the panel scroll position are persisted across page reloads (`GM_getValue`/`GM_setValue` + `sessionStorage`), so clicking "next question" keeps you where you were.

Small inline notes were removed from the UI; hover a **ⓘ** icon to see the same information as a tooltip.

---

## 2. How matching and filling work

- **Bank identity**: `questionHash(type, normalized stem)` — options are intentionally excluded, so shuffled or reworded options still match.
- **Fuzzy lookup**: `preparedTextSimilarity` over the stem only; no option-set Jaccard weighting.
- **Re-locating a question when filling**: `id → normalized stem → stem similarity ≥ 0.82 → index fallback`.
- **Fill guards**: face-proctored exam container pages (`/exam-ans/mooc2/exam/webmonitor`) and read-only paper-preview pages are skipped; option rows containing `a[href]` are never clicked; a URL change during filling aborts the remaining work.
- **CSV only**: import/export uses UTF-8 `.csv`. JSON / TSV / TXT / XLSX are no longer accepted. See [`examples/questions.sample.csv`](examples/questions.sample.csv).

### Userscript metadata

`vite-plugin-monkey` generates `dist/study-helper.user.js` with:

```
@match       *://*.chaoxing.com/*
@match       *://*.xuexitong.com/*
@match       *://*.xuexi365.com/*
@updateURL   https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js
@downloadURL https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js
@supportURL  https://github.com/jialuo999/xxt_study/issues
@run-at      document-idle
```

`connect: ["*"]` and `GM_xmlhttpRequest` are used for AI / remote bank calls. `isTrustedOrigin` only trusts the Chaoxing official suffixes and `.edu.cn` for cross-frame messages.

---

## 3. Remote question bank

Enable under **Question bank → Bank settings**. The script POSTs:

```json
{
  "question": "题干",
  "type": "single",
  "options": [{ "key": "A", "text": "选项 1" }]
}
```

Expected response:

```json
{ "answer": ["A"], "confidence": 0.92 }
```

`answerPath` / `confidencePath` support dot paths (e.g. `data.answer`). No third-party bank keys are bundled. On failure the solver falls back to the local bank, then AI.

---

## 4. Supported pages

| Page | Capability |
| --- | --- |
| `/mycourse/studentstudy` chapter study | Automatic page turning, resume |
| `/knowledge/cards` knowledge cards | In-card paging, wait for video, skip completed task points |
| `ananas/modules/video/` video | Wait for playback to finish |
| `pan-yz.chaoxing.com/screen/...` document preview | Auto-scroll to the end (reading / document task points) |
| `ananas/modules/pdf/`, `/readsvr/` document / reading | Auto-scroll / page turning (when a task point is detected) |
| `/work/doHomeWorkNew` and other assignment pages | Collect, fill in, submit |
| `/exam-ans/exam/test/...` exam | Collect / fill in / submit (disabled by default) |
| `/exam-ans/mooc2/exam/webmonitor` | Face-proctored container — deliberately not filled |
| `/mooc2/exam/preview`, `/exam/preview` | Read-only preview — deliberately not filled |

Font-based anti-scraping decoding is handled in `src/platform/chaoxing/font/`.

---

## 5. Adding other platforms (generic adapter)

The `@match` list covers Chaoxing official domains only. To experiment with another platform:

1. Add the domain (e.g. `*://*.example.com/*`) to `userscript.match` in `vite.config.ts`, then rebuild and reinstall.
2. In the panel, open **Settings → Advanced & generic adapter** and enter selector JSON:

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

3. Save and refresh. The generic adapter is experimental; complex pages still need a dedicated `PlatformAdapter` under `src/platform/`.

---

## 6. Development (this is where `npm` belongs)

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev          # Vite dev server + userscript injection
npm run build        # tsc --noEmit && vite build → dist/study-helper.user.js
npm run typecheck    # TypeScript only
npm test             # unit / DOM / integration tests (vitest run)
npm run test:watch
npm run test:sandbox # Windows-restricted-sandbox workaround
npm run build:sandbox
```

Open `dev/preview.html` via `file://` to see the local mock assignment page and the floating panel — no real account needed.

### Layout

```
src/main.ts                 entry
src/app/                    host controller, agent, boot
src/core/                   types, settings, i18n, logger, messages
src/platform/chaoxing/      Chaoxing adapter (selectors, question, fill, submit, next, verification)
src/bank/                   CSV parser, local bank, remote query
src/solver/                 solving pipeline
src/ui/                     Preact panel, pages, components, theme.css
tests/                      unit / dom / integration
```

### Releasing

`vite.config.ts` reads the version from `package.json`. Build, then attach `dist/study-helper.user.js` as the asset `study-helper.user.js` to a GitHub Release; `@updateURL`/`@downloadURL` always point at `releases/latest/download/`.

### Troubleshooting the test runner

In restricted/offline environments `rolldown` may fail with `Cannot find native binding`. Install the matching platform binding without touching `package.json`:

```bash
npm install --no-save --no-audit --no-fund \
  --registry=https://registry.npmmirror.com \
  @rolldown/binding-linux-x64-gnu@1.2.15
```

---

## 7. Attribution

MIT License, see [LICENSE](LICENSE). Selectors and page structures take inspiration from the MIT-licensed [CodFrm/cxmooc-tools](https://github.com/CodFrm/cxmooc-tools). Full attribution, license texts, and the 2026-12 review of borrowed projects are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

**Disclaimer**: personal study assistance and automation-efficiency research only. Do not use for exam proxy, course farming, or falsifying study records.
