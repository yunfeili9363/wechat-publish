import { DEFAULT_ARTICLE_SECTIONS, DEFAULT_CASE_SECTIONS, DEFAULT_IMAGE_STORY_SECTIONS, DEFAULT_MIXED_MEDIA_SECTIONS } from './shared/prompts.ts';
import type { ArticleDraft, ArticleIntent, ArticleSection, InputAsset, LayoutType } from './shared/types.ts';

type ComposeOptions = {
  intent: ArticleIntent;
  layout: LayoutType;
  sourceAssets: InputAsset[];
  userGoal?: string;
  author?: string;
  styleSummary?: string;
};

type ParsedTextAsset = {
  body: string;
  frontmatter: Record<string, string>;
};

function parseFrontmatter(rawText: string): ParsedTextAsset {
  const match = rawText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { body: rawText, frontmatter: {} };
  }

  const frontmatter: Record<string, string> = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const index = line.indexOf(':');
    if (index <= 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key) frontmatter[key] = value;
  }

  return {
    body: rawText.slice(match[0].length),
    frontmatter,
  };
}

function collectText(sourceAssets: InputAsset[]): { text: string; frontmatter: Record<string, string> } {
  const textAssets = sourceAssets
    .filter((asset) => asset.kind === 'text')
    .map((asset) => parseFrontmatter(asset.rawText?.trim() ?? ''))
    .filter((asset) => asset.body.trim().length > 0);

  const preferredFrontmatter = textAssets.find((asset) => Object.keys(asset.frontmatter).length > 0)?.frontmatter ?? {};

  return sourceAssets
    .filter((asset) => asset.kind === 'text')
    .map((asset) => parseFrontmatter(asset.rawText?.trim() ?? '').body)
    .filter(Boolean)
    .reduce<{ text: string; frontmatter: Record<string, string> }>((acc, item) => {
      acc.text = acc.text ? `${acc.text}\n\n${item}` : item;
      acc.frontmatter = preferredFrontmatter;
      return acc;
    }, { text: '', frontmatter: preferredFrontmatter });
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/^#+\s*/gm, '').trim())
    .filter((paragraph) => paragraph.length > 0);
}

function pickTitle(text: string, layout: LayoutType): string {
  const headingMatch = text.match(/^#\s+(.+)$/m);
  if (headingMatch) return headingMatch[1]!.trim();

  const firstSentence = splitParagraphs(text)[0] ?? '';
  const normalized = firstSentence.replace(/[。！？!?.].*$/, '').trim();
  if (normalized.length >= 8) return normalized.slice(0, 32);

  switch (layout) {
    case 'case_study':
      return '这件事我是怎么做成的';
    case 'image_story':
      return '这组素材背后的重点，我帮你拆开讲';
    case 'mixed_media':
      return '把这组图文和视频整理成一篇能看懂的文章';
    default:
      return '这篇内容，我帮你整理成公众号文章了';
  }
}

function pickSummary(text: string): string {
  const clean = text.replace(/\s+/g, '');
  if (clean.length === 0) return '这是一篇根据现有素材整理出的公众号文章草稿，已包含标题、摘要、正文结构和媒体插入建议。';
  const summary = clean.slice(0, 110).replace(/[。！？!?,，、；;：:]+$/u, '');
  return summary.length >= 80 ? summary : `${summary}。这篇草稿已经按公众号阅读习惯补齐了结构、过渡和媒体位置，方便直接预览后入草稿。`;
}

function buildSections(layout: LayoutType, paragraphs: string[], mediaAssets: InputAsset[], intent: ArticleIntent): ArticleSection[] {
  const headings = layout === 'case_study'
    ? DEFAULT_CASE_SECTIONS
    : layout === 'image_story'
      ? DEFAULT_IMAGE_STORY_SECTIONS
      : layout === 'mixed_media'
        ? DEFAULT_MIXED_MEDIA_SECTIONS
        : DEFAULT_ARTICLE_SECTIONS;

  const targetCount = Math.min(Math.max(headings.length, 3), 6);
  const bucketSize = Math.max(1, Math.ceil(Math.max(paragraphs.length, targetCount) / targetCount));
  const sections: ArticleSection[] = [];

  for (let index = 0; index < targetCount; index += 1) {
    const slice = paragraphs.slice(index * bucketSize, (index + 1) * bucketSize);
    const fallbackParagraph = intent === 'ghostwrite_from_notes'
      ? ['这里先补上这一部分的核心信息，再把截图或素材放到对应位置。']
      : ['这一部分延续前文展开，保留原有信息并补齐过渡。'];
    sections.push({
      heading: headings[index] ?? `第 ${index + 1} 部分`,
      paragraphs: slice.length > 0 ? slice : fallbackParagraph,
      media: [],
    });
  }

  mediaAssets.forEach((asset, index) => {
    const sectionIndex = Math.min(index, sections.length - 1);
    if (!asset.path) return;
    sections[sectionIndex]!.media.push({
      kind: asset.kind,
      path: asset.path,
      caption: asset.kind === 'video' ? '这里插入一个视频补充说明。' : '这里插入一张配图或截图，帮助读者理解这一段内容。',
    });
  });

  return sections;
}

function buildBodyMarkdown(title: string, summary: string, sections: ArticleSection[]): string {
  const lines: string[] = [`# ${title}`, '', summary, ''];

  for (const section of sections) {
    if (section.heading) {
      lines.push(`## ${section.heading}`);
      lines.push('');
    }
    for (const paragraph of section.paragraphs) {
      lines.push(paragraph);
      lines.push('');
    }
    for (const media of section.media) {
      if (media.kind === 'image') {
        lines.push(`![](${media.path})`);
      } else {
        lines.push(`[视频素材：${media.path}]`);
      }
      if (media.caption) {
        lines.push(media.caption);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

export function composeArticle(options: ComposeOptions): ArticleDraft {
  const collected = collectText(options.sourceAssets);
  const text = collected.text;
  const paragraphs = splitParagraphs(text);
  const mediaAssets = options.sourceAssets.filter((asset) => asset.kind === 'image' || asset.kind === 'video');
  const title = collected.frontmatter.title || pickTitle(text || options.userGoal || '', options.layout);
  const summary = collected.frontmatter.description || collected.frontmatter.summary || pickSummary(text || options.userGoal || title);
  const sections = buildSections(options.layout, paragraphs, mediaAssets, options.intent);
  const bodyMarkdown = buildBodyMarkdown(title, summary, sections);
  const coverImage = mediaAssets.find((asset) => asset.kind === 'image')?.path;

  return {
    intent: options.intent,
    layout: options.layout,
    title,
    summary,
    author: options.author,
    bodyMarkdown,
    sections,
    coverImage,
    sourceAssets: options.sourceAssets,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  throw new Error('compose-article.ts is intended to be imported by the skill orchestrator.');
}
