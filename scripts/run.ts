import fs from 'node:fs';
import path from 'node:path';
import { analyzeStyle } from './analyze-style.ts';
import { classifyTask } from './classify-task.ts';
import { chooseLayout } from './choose-layout.ts';
import { composeArticle } from './compose-article.ts';
import { deAiFilter } from './deai-filter.ts';
import { detectInput } from './detect-input.ts';
import { fetchUrlMaterial } from './fetch-url.ts';
import { generateCoverImage } from './generate-image.ts';
import { runPreflightCheck } from './preflight-check.ts';
import { publishDraftInBrowser } from './publish-browser.ts';
import { renderPreview } from './render-preview.ts';
import { readConfig } from './shared/config.ts';
import { countScreenshotLikeImages } from './shared/media.ts';
import { CASE_SIGNALS } from './shared/prompts.ts';
import type { StyleProfile } from './shared/types.ts';
import { extractVideoMaterial } from './video-extract.ts';

function usage(): never {
  console.log(`wechat-publish run

Usage:
  bun run.ts [--goal "<text>"] [--author "<name>"] [--style "<name>"] [--sample <file>] [--preview] [--publish] <materials...>
`);
  process.exit(0);
}

function styleConfigPath(): string {
  return path.resolve(process.cwd(), 'skills/wechat-publish/styles/config.json');
}

function loadStyleProfiles(): Record<string, StyleProfile> {
  const configPath = styleConfigPath();
  if (!fs.existsSync(configPath)) return {};
  return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as Record<string, StyleProfile>;
}

function saveStyleProfile(profile: StyleProfile): void {
  const configPath = styleConfigPath();
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  const current = loadStyleProfiles();
  current[profile.name] = profile;
  fs.writeFileSync(configPath, JSON.stringify(current, null, 2));
}

function buildSignals(text: string, imageCount: number, videoCount: number) {
  const normalized = text.replace(/\s+/g, '');
  const caseSignalCount = CASE_SIGNALS.reduce((count, signal) => count + (normalized.includes(signal) ? 1 : 0), 0);
  return {
    textLength: normalized.length,
    imageCount,
    videoCount,
    hasStructuredHeadings: /^#{1,3}\s+/m.test(text),
    hasExistingParagraphs: text.split(/\n{2,}/).filter((item) => item.trim().length > 10).length >= 3,
    caseSignalCount,
  };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) usage();

  let goal = '';
  let author = '';
  let directPublish = false;
  let forcePreview = false;
  let styleName = '';
  const samplePaths: string[] = [];
  const items: string[] = [];

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (arg === '--goal' && args[index + 1]) goal = args[++index]!;
    else if (arg === '--author' && args[index + 1]) author = args[++index]!;
    else if (arg === '--style' && args[index + 1]) styleName = args[++index]!;
    else if (arg === '--sample' && args[index + 1]) samplePaths.push(args[++index]!);
    else if (arg === '--preview') forcePreview = true;
    else if (arg === '--publish') directPublish = true;
    else items.push(arg);
  }

  if (items.length === 0) {
    console.error('请至少提供一份文本、图片或视频素材。');
    process.exit(1);
  }

  const config = readConfig();
  if (!config) {
    console.error('还没有完成首次设置，请先运行 bun skills/wechat-publish/scripts/first-run-setup.ts');
    process.exit(1);
  }
  const selectedStyle = styleName || config?.default_style || 'general';
  if (samplePaths.length > 0) {
    saveStyleProfile(analyzeStyle(samplePaths, selectedStyle));
  }
  const styleProfiles = loadStyleProfiles();
  const detected = detectInput({ items });
  for (const asset of [...detected.assets]) {
    if (asset.kind === 'url' && asset.rawText) {
      const fetched = fetchUrlMaterial(asset.rawText);
      detected.assets.push({
        kind: 'text',
        rawText: fetched.markdownText,
        path: fetched.markdownPath,
      });
    }
  }
  for (const asset of [...detected.assets]) {
    if (asset.kind === 'video' && asset.path) {
      const extracted = extractVideoMaterial(asset.path);
      detected.assets.push({
        kind: 'text',
        rawText: extracted.transcriptText,
        path: extracted.videoPath,
      });
    }
  }
  const text = detected.assets
    .filter((asset) => asset.kind === 'text')
    .map((asset) => asset.rawText ?? '')
    .join('\n\n');
  const imageCount = detected.assets.filter((asset) => asset.kind === 'image').length;
  const videoCount = detected.assets.filter((asset) => asset.kind === 'video').length;
  const signals = buildSignals(text, imageCount, videoCount);

  const classification = classifyTask({
    textLength: signals.textLength,
    imageCount,
    videoCount,
    hasStructuredHeadings: signals.hasStructuredHeadings,
    hasExistingParagraphs: signals.hasExistingParagraphs,
  });
  const layoutChoice = chooseLayout({
    imageCount,
    videoCount,
    textLength: signals.textLength,
    screenshotLikeImageCount: countScreenshotLikeImages(detected.assets),
    caseSignalCount: signals.caseSignalCount,
  });
  const draft = composeArticle({
    intent: classification.intent,
    layout: layoutChoice.layout,
    sourceAssets: detected.assets,
    userGoal: goal,
    author: author || config.default_author || '',
    styleSummary: styleProfiles[selectedStyle]?.summary,
  });
  draft.summary = deAiFilter(draft.summary);
  draft.bodyMarkdown = deAiFilter(draft.bodyMarkdown);
  if (detected.assets.every((asset) => asset.kind !== 'image')) {
    try {
      const generated = generateCoverImage(draft.title, draft.summary);
      detected.assets.push({
        kind: 'image',
        path: generated.imagePath,
        caption: 'AI 自动补图',
      });
      draft.coverImage = generated.imagePath;
      if (draft.sections.length > 0) {
        draft.sections[0]!.media.unshift({
          kind: 'image',
          path: generated.imagePath,
          caption: 'AI 自动补图',
        });
      }
      draft.bodyMarkdown = `# ${draft.title}\n\n${draft.summary}\n\n![](${generated.imagePath})\n\n${draft.sections.map((section) => {
        const parts: string[] = [];
        if (section.heading) parts.push(`## ${section.heading}`);
        parts.push(...section.paragraphs);
        for (const media of section.media) {
          if (media.kind === 'image') parts.push(`![](${media.path})`);
          else parts.push(`[视频素材：${media.path}]`);
          if (media.caption) parts.push(media.caption);
        }
        return parts.join('\n\n');
      }).join('\n\n')}`;
    } catch (error) {
      console.warn(error instanceof Error ? error.message : String(error));
    }
  }

  console.log(renderPreview(draft, true));
  if (styleProfiles[selectedStyle]) {
    console.log(`\n风格：${selectedStyle} -> ${styleProfiles[selectedStyle]!.summary}`);
  }
  if (classification.route === 'outline_first') {
    console.log('\n当前素材较碎，建议先确认提纲再扩写正文。');
  }

  const shouldPublishDirectly = directPublish || /直接发|直接发布|直接入草稿/i.test(goal);
  if ((forcePreview || classification.route === 'outline_first') && !shouldPublishDirectly) {
    return;
  }
  if (!shouldPublishDirectly && config.default_preview_before_publish) {
    return;
  }

  const preflight = runPreflightCheck();
  if (!preflight.ok) {
    console.error(preflight.summary);
    process.exit(1);
  }

  const publishResult = publishDraftInBrowser(draft);
  if (!publishResult.ok) {
    console.error(publishResult.summary);
    process.exit(1);
  }

  console.log(publishResult.summary);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
