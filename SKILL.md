---
name: wechat-publish
description: Use when the user wants to turn mixed materials such as text, screenshots, URLs, images, and videos into a polished WeChat Official Account article with style imitation, de-AI writing cleanup, automatic layout, and browser-based draft publishing.
---

# WeChat Publish

Use this skill when the user gives article materials and wants a beginner-friendly path to:

1. collect mixed inputs
2. optionally learn a writing style from sample articles
3. route between direct full-article generation and outline-first generation
4. compose a WeChat-ready draft
5. reduce AI-sounding phrasing
6. fetch URL material with the bundled URL capture flow when needed
7. publish to the WeChat draft box through the bundled browser flow

Primary entrypoint:

- `scripts/run.ts`

## Workflow

1. Run `scripts/first-run-setup.ts` if config is missing.
2. Run `scripts/run.ts` for the full v2 flow.
3. Inside the flow, run `scripts/detect-input.ts` on the incoming materials.
4. If style samples are provided, run `scripts/analyze-style.ts` and save them into `styles/config.json`.
5. Run `scripts/classify-task.ts` to choose one intent:
   - `polish_existing_article`
   - `compose_from_materials`
   - `ghostwrite_from_notes`
6. Run `scripts/choose-layout.ts` to auto-pick one layout:
   - `article`
   - `image_story`
   - `case_study`
   - `mixed_media`
7. If video exists, run `scripts/video-extract.ts`.
8. Compose an `ArticleDraft` with `scripts/compose-article.ts`.
9. Run `scripts/deai-filter.ts`.
10. Publish by default. If the router chooses `outline_first`, stop after preview and wait for confirmation.

## Product Rules

- Default to `browser` publishing.
- Default to direct draft publishing. Fall back to preview when the material is too fragmented.
- Do not expose API/CDP/whitelist terminology to the user.
- Translate technical failures into one clear next step.
- Video uses a lightweight extraction placeholder in v2 unless a sidecar transcript exists.
- URL is accepted as reference input and fetched by the bundled `scripts/url-to-markdown/` flow.
- Style imitation is optional. If no style is configured, use the general profile.
- Automatic image generation is intentionally not enabled in the current version.

## Scripts

- `scripts/first-run-setup.ts`
  Creates `~/.codex-tools/wechat-publish/config.json` with sane defaults.
- `scripts/run.ts`
  Runs the v2 collect → style → route → compose → de-AI → publish flow.
- `scripts/detect-input.ts`
  Normalizes text, markdown, URLs, images, and videos into `InputAsset[]`.
- `scripts/classify-task.ts`
  Chooses the article intent and router mode from detected material.
- `scripts/analyze-style.ts`
  Learns a lightweight style profile from sample articles.
- `scripts/choose-layout.ts`
  Picks the default structure template.
- `scripts/compose-article.ts`
  Builds a deterministic `ArticleDraft`.
- `scripts/deai-filter.ts`
  Rewrites a few high-frequency AI-sounding patterns into more natural phrasing.
- `scripts/video-extract.ts`
  Loads a sidecar transcript if present and otherwise creates a placeholder video note.
- `scripts/render-preview.ts`
  Produces a compact outline preview for router fallback.
- `scripts/preflight-check.ts`
  Runs the browser publishing environment check.
- `scripts/fetch-url.ts`
  Fetches URL materials through the bundled `scripts/url-to-markdown/` capture pipeline.
- `scripts/publish-browser.ts`
  Saves the generated article into the WeChat draft box through the standalone browser publisher inside this skill.

## References

- Quickstart: [references/quickstart.md](references/quickstart.md)
- Style analysis: [references/style-analysis.md](references/style-analysis.md)
- Config shape: [references/config-schema.md](references/config-schema.md)
- Layout rules: [references/layout-rules.md](references/layout-rules.md)
- Writing rules: [references/writing-rules.md](references/writing-rules.md)
- Publish flow: [references/publish-flow.md](references/publish-flow.md)
- Troubleshooting: [references/troubleshooting.md](references/troubleshooting.md)
