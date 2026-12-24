[English](README.md) | **简体中文**

# Xxt Study（学习通助手）

给学习通 / 超星页面加上 **自动翻页**、**识别题目并作答**、**本地题库检索**、**AI 解题** 的小工具。

普通用户只要装一个浏览器扩展 + 下载一个文件就行，**不用 npm、不用编译、不用写代码**。

---

## 安装（约 2 分钟）

**第 1 步：装油猴插件**

在 Chrome / Edge / Firefox 里安装 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/)，并在浏览器扩展管理里启用它。

**第 2 步：装脚本**

点下面的链接，在油猴弹出的页面点 **安装**：

> 👉 **[点此安装 study-helper.user.js](https://github.com/jialuo999/xxt_study/releases/latest/download/study-helper.user.js)**

如果链接没有弹出安装页，手动来一次：

1. 打开 [Releases 最新版](https://github.com/jialuo999/xxt_study/releases/latest)，下载 `study-helper.user.js`。
2. 打开油猴管理面板 → **实用工具** → **从文件导入**，选中刚下载的 `.user.js`。
3. 确认安装。

**第 3 步：开始用**

打开学习通页面，右下角会出现悬浮球。点它，或者按 `Alt+Shift+S`，展开面板。

> 脚本会通过油猴自动检查更新。想手动更新：油猴管理面板 → **检查更新**，或再点一次上面的安装链接。

---

## 第一次用，看这张表就够了

| 你想做的事 | 去哪里 |
| --- | --- |
| 看看脚本识别到了什么 | 面板 → **主页** |
| 扫描题目、看答案 | 面板 → **答题** |
| 打开自动翻页 / 自动答题 | 面板 → **答题** → 页面最下面的「答题设置」 |
| 导入自己的题库 | 面板 → **题库** → 选一个 `.csv` 文件 |
| 用 AI 解题 | 面板 → **答题** → 最下面的「AI 接口」，填自己的 API Key |
| 换界面语言 / 主题 | 面板 → **设置** |

小字的说明已经收起来了：把鼠标悬停在 **ⓘ** 图标上就能看到提示。

---

## 功能一览

- 自动翻页、章节树跳转、多任务点顺序播放
- 阅读 / PDF / 文档 / PPT 任务点
- 字体反爬解码
- 本地题库匹配（按**题干内容**匹配，选项乱序也能命中）
- AI 解题（需自行接入 API）
- 界面语言：中文 / English，默认跟随浏览器语言

---

## 题库：只支持 CSV

题库**只认 CSV 文件**（`.csv`，UTF-8）。先下载示例，用 Excel / WPS / 记事本改就行：

[`examples/questions.sample.csv`](examples/questions.sample.csv)

```csv
type,question,optionA,optionB,optionC,optionD,answer,source
single,下列哪个是质数？,2,4,6,8,A,自建题库
multiple,以下属于编程语言的有？,Python,HTML,Java,CSS,"A,C",自建题库
judge,地球是圆的。,正确,错误,,,对,自建题库
fill,中国的首都是____。,北京,,,,,北京,自建题库
```

也支持简洁的 `options` 列：

```csv
type,question,options,answer,source
single,下列哪个是质数？,"2|4|6|8",A,自建题库
```

答案写法：

- 选择题：`A`、`AC`、`A,C`、`A、C`，或选项全文
- 判断题：`对/错`、`正确/错误`、`√/×`、`T/F`、`true/false`
- 填空题：多个空用 `|`、`；`、`;` 或换行分隔
- 简答题：直接写文本

手上只有 `.xlsx`？先另存为 CSV（UTF-8）。

> 匹配按**题干内容**算，不按选项算。选项被乱序、改写，照样能命中。

---

## 常见问题

**右下角没有悬浮球**
确认油猴已启用、脚本在油猴面板里是开启状态、页面是学习通官方域名（chaoxing.com / xuexitong.com / xuexi365.com），然后刷新页面。

**答案填不进去 / 直接跳到试卷预览**
只读预览页、人脸监考版考试容器页会被脚本主动跳过，避免误点跳进整卷预览；请回到正常答题页。原因可以在面板 → **日志** 里看到。

**点了「下一题」，面板又跳回主页**
现在会记住上次的标签页和滚动位置；如果还出现，刷新一次并看 **日志** 标签。

**我需要跑 npm 吗？**
不需要。只有想从源码开发 / 自己构建脚本的人才用 npm，见 [高级与开发文档](ADVANCED.zh-CN.md)。

---

## 更多

- [高级与开发文档](ADVANCED.zh-CN.md) — AI / 远程题库 / 自动翻页设置、支持的页面、通用适配器、开发命令、构建与测试
- [Advanced & Developer Guide](ADVANCED.md)
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) — 借鉴项目出处与许可

由 jialuo 开发 · https://github.com/jialuo999/xxt_study · MIT 许可，见 [LICENSE](LICENSE)。

---

**免责声明**：本工具仅供个人学习辅助与自动化效率研究。使用本工具造成的成绩、账号、学术诚信或平台规则后果由使用者自行承担。请勿用于代考、刷课、伪造学习记录或任何违规用途。
