# Quickstart

`wechat-publish` 用来把文本、截图、图片、视频、URL 素材整理成公众号文章，并通过浏览器方式保存到公众号草稿箱。

## 当前可用能力

- 本地 markdown / txt 文章发草稿
- 本地文章 + 图片发草稿
- URL 抓取后发草稿
- 基础风格分析
- 基础去 AI 味处理

## 当前默认行为

- 默认发布方式：`browser`
- 默认策略：直接入草稿
- 当素材太碎时：先停在提纲预览
- 当前不会强制自动补图

## 首次配置

先运行：

```bash
bun skills/wechat-publish/scripts/first-run-setup.ts
```

这会写入：

`~/.codex-tools/wechat-publish/config.json`

## 常用命令

### 1. 本地文章直接发草稿

```bash
bun skills/wechat-publish/scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md
```

### 2. 本地文章 + 图片发草稿

```bash
bun skills/wechat-publish/scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  /path/to/article.md \
  /path/to/image1.png \
  /path/to/image2.png
```

### 3. URL 抓取后直接发草稿

```bash
bun skills/wechat-publish/scripts/run.ts \
  --goal "直接发到公众号草稿箱" \
  --publish \
  "https://mp.weixin.qq.com/s/xxxxx"
```

### 4. 只看预览

```bash
bun skills/wechat-publish/scripts/run.ts \
  --goal "帮我整理成公众号文章" \
  --preview \
  /path/to/article.md
```

### 5. 学习一种写作风格

```bash
bun skills/wechat-publish/scripts/run.ts \
  --style technical \
  --sample /path/to/sample-1.md \
  --sample /path/to/sample-2.md \
  --preview \
  /path/to/article.md
```

## URL 与图片增强能力

### URL 抓取

`wechat-publish` 会调用 `baoyu-url-to-markdown`。

如果第一次使用 URL 抓取，需要先确保它的依赖和配置可用。

### 自动补图

当前代码已经接入 `baoyu-image-gen`，但只有在你配置好图片生成 provider 和 API key 后才会真正可用。

如果未配置，主链路仍然可以继续发稿，只是不会自动补图。

## 当前建议

- 想稳定发稿：优先使用本地文章 + 本地图片
- 想测 URL 链路：直接给公众号链接
- 想测 AI 补图：先补 `baoyu-image-gen` 配置
