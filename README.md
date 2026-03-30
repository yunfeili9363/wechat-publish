# wechat-publish

[中文](#中文说明) | [English](#english)

`wechat-publish` is a standalone skill for turning mixed materials into a WeChat Official Account draft. It is designed for a beginner-friendly workflow: give it text, screenshots, local images, videos, or a URL, and it helps organize, polish, format, and publish the result into the WeChat draft box.

## 中文说明

`wechat-publish` 是一个独立 skill，用来把混合素材整理成微信公众号草稿。它面向小白场景设计，支持你直接提供文本、截图、本地图片、视频或 URL，然后自动完成整理、润色、排版，并保存到公众号草稿箱。

### 功能概览

- 把本地 Markdown 或文本文件整理成公众号草稿
- 支持文本、图片、截图、视频、URL 混合输入
- 支持基于样本文章做轻量风格学习
- 支持基础去 AI 味处理，让文案更自然
- 默认走浏览器方式发到公众号草稿箱
- 当素材过于零散时，会自动退回提纲预览

### 当前状态

目前可用：

- 本地文章 -> 公众号草稿
- 本地文章 + 图片 -> 公众号草稿
- URL 抓取 -> 文章草稿
- URL 抓取 -> 公众号草稿
- 基础风格分析与结构选择

可选增强：

- 自动补图功能已经接入代码，但需要额外配置图片生成 provider
- 视频目前默认使用轻量 transcript 占位说明，除非提供 sidecar transcript

### 仓库结构

```text
wechat-publish/
├── SKILL.md
├── references/
├── assets/
├── samples/
├── styles/
└── scripts/
```

重要路径：

- `SKILL.md`：skill 主说明
- `references/quickstart.md`：最快上手文档
- `scripts/run.ts`：主流程入口
- `scripts/first-run-setup.ts`：首次配置脚本

### 快速开始

#### 1. 安装脚本依赖

```bash
cd scripts
bun install
```

#### 2. 执行首次配置

```bash
bun scripts/first-run-setup.ts
```

它会生成：

```text
~/.codex-tools/wechat-publish/config.json
```

#### 3. 发布本地文章

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md
```

#### 4. 发布本地文章 + 图片

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md \
  /path/to/image1.png \
  /path/to/image2.png
```

#### 5. 从 URL 抓取后发布

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  "https://mp.weixin.qq.com/s/xxxxx"
```

#### 6. 只看预览，不发稿

```bash
bun scripts/run.ts \
  --goal "帮我整理成公众号文章" \
  --preview \
  /path/to/article.md
```

### 环境要求

- `bun`
- Chrome 或 Chromium
- 可用的微信公众号后台浏览器登录态
- 如果系统提示，需要允许本地浏览器自动化权限

如果你要启用增强能力，还需要：

- `baoyu-url-to-markdown`：用于 URL 抓取
- `baoyu-image-gen`：用于自动补图
- `baoyu-post-to-wechat`：用于外部发布链路

### 推荐使用方式

最稳的流程是：

1. 先准备一篇本地 Markdown 文章
2. 把文章配图也准备成本地文件
3. 运行发布命令
4. 让 skill 自动保存到公众号草稿箱

### 文档入口

- [SKILL.md](./SKILL.md)
- [Quickstart](./references/quickstart.md)
- [Config Schema](./references/config-schema.md)
- [Style Analysis](./references/style-analysis.md)
- [Layout Rules](./references/layout-rules.md)
- [Writing Rules](./references/writing-rules.md)
- [Publish Flow](./references/publish-flow.md)
- [Troubleshooting](./references/troubleshooting.md)

### 备注

- 默认发布方式是浏览器发稿，不是公众号 API。
- URL 抓取和自动补图依赖外部 skill 的安装与配置。
- 当前仓库聚焦于“草稿生成”和“草稿发布”，不是一键正式群发。

## English

`wechat-publish` is a standalone skill for turning mixed materials into a WeChat Official Account draft. It is designed for a beginner-friendly workflow: give it text, screenshots, local images, videos, or a URL, and it helps organize, polish, format, and publish the result into the WeChat draft box.

### What It Does

- Turns local Markdown or text files into WeChat-ready drafts
- Accepts mixed inputs such as text, images, screenshots, videos, and URLs
- Supports lightweight style imitation from sample articles
- Applies basic de-AI cleanup to make wording read more naturally
- Uses browser-based draft publishing by default
- Falls back to an outline preview when the material is too fragmented

### Current Status

Working now:

- Local article -> WeChat draft
- Local article + images -> WeChat draft
- URL fetch -> article draft
- URL fetch -> WeChat draft
- Basic style analysis and layout selection

Optional / extra setup:

- AI image generation is supported in code, but requires extra provider configuration
- Video uses a lightweight transcript placeholder unless a sidecar transcript exists

### Repository Structure

```text
wechat-publish/
├── SKILL.md
├── references/
├── assets/
├── samples/
├── styles/
└── scripts/
```

Important paths:

- `SKILL.md`: entry instructions for the skill
- `references/quickstart.md`: fastest way to start using it
- `scripts/run.ts`: main workflow entrypoint
- `scripts/first-run-setup.ts`: first-time setup

### Quick Start

#### 1. Install script dependencies

```bash
cd scripts
bun install
```

#### 2. Run first-time setup

```bash
bun scripts/first-run-setup.ts
```

This creates:

```text
~/.codex-tools/wechat-publish/config.json
```

#### 3. Publish a local article

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md
```

#### 4. Publish a local article with images

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md \
  /path/to/image1.png \
  /path/to/image2.png
```

#### 5. Publish from a URL

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  "https://mp.weixin.qq.com/s/xxxxx"
```

#### 6. Preview without publishing

```bash
bun scripts/run.ts \
  --goal "帮我整理成公众号文章" \
  --preview \
  /path/to/article.md
```

### Environment Requirements

- `bun`
- Chrome or Chromium
- A working WeChat Official Account browser login session
- Local browser automation permissions if your system asks for them

If you want the optional enhancement features:

- `baoyu-url-to-markdown` available for URL capture
- `baoyu-image-gen` configured if you want automatic image generation
- `baoyu-post-to-wechat` available if you want to use the external publisher path

### Recommended Workflow

For the most stable experience:

1. Prepare a Markdown article locally
2. Put your article images in local files
3. Run the publish command
4. Let the skill save the result into the WeChat draft box

### Documentation

- [SKILL.md](./SKILL.md)
- [Quickstart](./references/quickstart.md)
- [Config Schema](./references/config-schema.md)
- [Style Analysis](./references/style-analysis.md)
- [Layout Rules](./references/layout-rules.md)
- [Writing Rules](./references/writing-rules.md)
- [Publish Flow](./references/publish-flow.md)
- [Troubleshooting](./references/troubleshooting.md)

### Notes

- The default publishing path is browser-based, not the WeChat API path.
- URL and image-generation integrations depend on external skills being available and configured.
- This repository is focused on draft generation and draft publishing, not one-click final public publishing.
