# wechat-publish

`wechat-publish` is a standalone skill for turning mixed materials into a WeChat Official Account draft. It is designed for a beginner-friendly workflow: give it text, screenshots, local images, videos, or a URL, and it helps organize, polish, format, and publish the result into the WeChat draft box.

## What It Does

- Turns local Markdown or text files into WeChat-ready drafts
- Accepts mixed inputs such as text, images, screenshots, videos, and URLs
- Supports lightweight style imitation from sample articles
- Applies basic de-AI cleanup to make wording read more naturally
- Uses browser-based draft publishing by default
- Falls back to an outline preview when the material is too fragmented

## Current Status

Working now:

- Local article -> WeChat draft
- Local article + images -> WeChat draft
- URL fetch -> article draft
- URL fetch -> WeChat draft
- Basic style analysis and layout selection

Optional / extra setup:

- AI image generation is supported in code, but requires extra provider configuration
- Video uses a lightweight transcript placeholder unless a sidecar transcript exists

## Repository Structure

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

## Quick Start

### 1. Install script dependencies

```bash
cd scripts
bun install
```

### 2. Run first-time setup

```bash
bun scripts/first-run-setup.ts
```

This creates:

```text
~/.codex-tools/wechat-publish/config.json
```

### 3. Publish a local article

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md
```

### 4. Publish a local article with images

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md \
  /path/to/image1.png \
  /path/to/image2.png
```

### 5. Publish from a URL

```bash
bun scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  "https://mp.weixin.qq.com/s/xxxxx"
```

### 6. Preview without publishing

```bash
bun scripts/run.ts \
  --goal "帮我整理成公众号文章" \
  --preview \
  /path/to/article.md
```

## Environment Requirements

- `bun`
- Chrome or Chromium
- A working WeChat Official Account browser login session
- Local browser automation permissions if your system asks for them

If you want the optional enhancement features:

- `baoyu-url-to-markdown` available for URL capture
- `baoyu-image-gen` configured if you want automatic image generation
- `baoyu-post-to-wechat` available if you want to use the external publisher path

## Recommended Workflow

For the most stable experience:

1. Prepare a Markdown article locally
2. Put your article images in local files
3. Run the publish command
4. Let the skill save the result into the WeChat draft box

## Documentation

- [SKILL.md](./SKILL.md)
- [Quickstart](./references/quickstart.md)
- [Config Schema](./references/config-schema.md)
- [Style Analysis](./references/style-analysis.md)
- [Layout Rules](./references/layout-rules.md)
- [Writing Rules](./references/writing-rules.md)
- [Publish Flow](./references/publish-flow.md)
- [Troubleshooting](./references/troubleshooting.md)

## Notes

- The default publishing path is browser-based, not the WeChat API path.
- URL and image-generation integrations depend on external skills being available and configured.
- This repository is focused on draft generation and draft publishing, not one-click final public publishing.
