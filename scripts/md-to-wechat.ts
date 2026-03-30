import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

interface ImageInfo {
  placeholder: string;
  localPath: string;
  originalPath: string;
}

interface ParsedResult {
  title: string;
  author: string;
  summary: string;
  htmlPath: string;
  contentImages: ImageInfo[];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function parseFrontmatter(content: string): { frontmatter: Record<string, string>; body: string } {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontmatter: {}, body: content };

  const frontmatter: Record<string, string> = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const index = line.indexOf(':');
    if (index <= 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key) frontmatter[key] = value;
  }

  return {
    frontmatter,
    body: content.slice(match[0].length),
  };
}

function extractTitle(markdown: string): string {
  const headingMatch = markdown.match(/^#\s+(.+)$/m);
  if (headingMatch) return headingMatch[1]!.trim();
  const firstParagraph = markdown.split(/\n{2,}/).map((item) => item.trim()).find(Boolean);
  return firstParagraph?.replace(/[。！？!?.].*$/, '').trim() || '未命名文章';
}

function extractSummary(markdown: string): string {
  const clean = markdown
    .replace(/^#.*$/gm, '')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[[^\]]+\]\([^)]+\)/g, '')
    .replace(/\s+/g, '');
  if (clean.length === 0) {
    return '这是一篇根据现有素材整理出的公众号文章草稿，已包含标题、摘要、正文结构和媒体插入建议。';
  }
  return clean.slice(0, 120);
}

function renderInline(text: string): string {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function convertMarkdown(markdownPath: string): ParsedResult {
  const content = fs.readFileSync(markdownPath, 'utf-8');
  const { frontmatter, body } = parseFrontmatter(content);
  const baseDir = path.dirname(markdownPath);
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-publish-html-'));
  const htmlPath = path.join(tempDir, 'temp-article.html');
  const contentImages: ImageInfo[] = [];

  let imageIndex = 0;
  const lines = body.split(/\r?\n/);
  const htmlLines: string[] = [
    '<!DOCTYPE html>',
    '<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(frontmatter.title || extractTitle(body))}</title>`,
    '</head><body><div id="output" style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Hiragino Sans GB,Microsoft YaHei,sans-serif;line-height:1.8;color:#1f2937;">',
  ];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('# ')) {
      htmlLines.push(`<h1>${renderInline(line.slice(2).trim())}</h1>`);
      continue;
    }
    if (line.startsWith('## ')) {
      htmlLines.push(`<h2>${renderInline(line.slice(3).trim())}</h2>`);
      continue;
    }
    if (line.startsWith('### ')) {
      htmlLines.push(`<h3>${renderInline(line.slice(4).trim())}</h3>`);
      continue;
    }
    const imageMatch = line.match(/^!\[[^\]]*\]\((.+)\)$/);
    if (imageMatch) {
      imageIndex += 1;
      const originalPath = imageMatch[1]!.trim();
      const localPath = path.isAbsolute(originalPath) ? originalPath : path.resolve(baseDir, originalPath);
      const placeholder = `WECHATIMGPH_${imageIndex}`;
      contentImages.push({ placeholder, localPath, originalPath });
      htmlLines.push(`<img src="${placeholder}" data-local-path="${escapeHtml(localPath)}" alt="" />`);
      continue;
    }
    if (/^\[[^\]]+\]$/.test(line) && line.includes('视频素材')) {
      htmlLines.push(`<p>${renderInline(line)}</p>`);
      continue;
    }
    htmlLines.push(`<p>${renderInline(line)}</p>`);
  }

  htmlLines.push('</div></body></html>');
  fs.writeFileSync(htmlPath, htmlLines.join('\n'));

  return {
    title: frontmatter.title || extractTitle(body),
    author: frontmatter.author || '',
    summary: frontmatter.summary || frontmatter.description || extractSummary(body),
    htmlPath,
    contentImages,
  };
}

function printUsage(): never {
  console.log(`Convert Markdown to WeChat-ready HTML with local image placeholders

Usage:
  bun md-to-wechat.ts <markdown_file>
`);
  process.exit(0);
}

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) printUsage();
  const markdownPath = args.find((arg) => !arg.startsWith('-'));
  if (!markdownPath) {
    console.error('Error: Markdown file path is required');
    process.exit(1);
  }
  if (!fs.existsSync(markdownPath)) {
    console.error(`Error: File not found: ${markdownPath}`);
    process.exit(1);
  }
  process.stdout.write(`${JSON.stringify(convertMarkdown(markdownPath), null, 2)}\n`);
}

main();
