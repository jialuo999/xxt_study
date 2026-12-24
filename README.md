**English** | [简体中文](README.zh-CN.md)

# Xxt Study

## Install & Use

**Step 1 — Install Tampermonkey**

Install [Tampermonkey](https://www.tampermonkey.net/) (or another userscript manager) in your browser, then enable it in your browser's extension manager.

**Step 2 — Install the script**

Click the link below, then press **Install** on the page Tampermonkey opens:

> 👉 **[Install study-helper.user.js](https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js)**

If the link above does not open the install page, install manually:

1. Go to [Releases](https://github.com/jialuo999/xxt_study/releases/latest) and download `study-helper.user.js`.
2. Open the Tampermonkey dashboard → **Utilities** → **Import from file** → pick the downloaded `.user.js`.
3. Confirm the install.

## Features

- Automatic page turning, chapter-tree navigation, sequential playback of multiple task points
- Reading / PDF / document / PPT task points
- Font-based anti-scraping decoding
- Local question-bank matching
- AI solving (you connect your own API)

---

## Question bank: CSV only

The question bank accepts **CSV files only** (`.csv`, UTF-8). Download the example and edit it in Excel / WPS / Notepad:

[`examples/questions.sample.csv`](examples/questions.sample.csv)

```csv
type,question,optionA,optionB,optionC,optionD,answer,source
single,下列哪个是质数？,2,4,6,8,A,自建题库
multiple,以下属于编程语言的有？,Python,HTML,Java,CSS,"A,C",自建题库
judge,地球是圆的。,正确,错误,,,对,自建题库
fill,中国的首都是____。,北京,,,,,北京,自建题库
```

A compact `options` column also works:

```csv
type,question,options,answer,source
single,下列哪个是质数？,"2|4|6|8",A,自建题库
```

Answer formats:

- Choice: `A`, `AC`, `A,C`, `A、C`, or the full option text
- True/false: `对/错`, `正确/错误`, `√/×`, `T/F`, `true/false`
- Fill-in-the-blank: separate blanks with `|`, `；`, `;`, or a newline
- Short answer: just the text

---

## FAQ

**The floating ball does not appear.**
Check that Tampermonkey is enabled, the script is enabled in its dashboard, and the page domain is an official Chaoxing / 学习通 domain. Refresh the page.

**Answers are not filled in, or it jumps straight to paper preview.**
Read-only preview pages and face-proctored exam containers are deliberately skipped to avoid jumping into paper preview. Go back to the normal answer page. The reason is shown in the panel → **Logs**.

**I clicked "next question" and the panel jumped back to Home.**
The script now remembers the last tab and scroll position; if it still happens, refresh once and check the **Logs** tab.

**Do I need to run `npm`?**
No. `npm` is only for people developing or building the script from source. See the [Advanced & Developer Guide](ADVANCED.md).

---

## More

- [Advanced & Developer Guide](ADVANCED.md) — AI / remote question bank / auto-turn settings, supported pages, generic adapter, dev commands, build & test
- [中文高级与开发文档](ADVANCED.zh-CN.md)
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) — attribution and licenses

Developed by jialuo · https://github.com/jialuo999/xxt_study · MIT License, see [LICENSE](LICENSE).

---

**Disclaimer**: This tool is intended only for personal study assistance and automation-efficiency research. Any consequences for grades, accounts, academic integrity, or platform rules caused by using this tool are borne by the user. Do not use it for exam proxy, course farming, falsifying study records, or any other rule-violating purpose.
