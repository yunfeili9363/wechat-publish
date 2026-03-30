import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export type GeneratedImage = {
  imagePath: string;
  prompt: string;
  source: 'ai-generated';
};

function externalScript(): string {
  return path.join(os.homedir(), '.agents', 'skills', 'baoyu-image-gen', 'scripts', 'main.ts');
}

export function buildCoverPrompt(title: string, summary: string): string {
  return `微信公众号文章封面图，主题：${title}。内容摘要：${summary}。要求：简洁、专业、适合公众号头图，有清晰视觉主体，不要堆很多文字。`;
}

export function generateCoverImage(title: string, summary: string): GeneratedImage {
  const prompt = buildCoverPrompt(title, summary);
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-publish-image-'));
  const imagePath = path.join(outputDir, 'cover.png');
  const script = externalScript();
  const result = spawnSync('bun', [script, '--prompt', prompt, '--image', imagePath, '--json'], {
    encoding: 'utf-8',
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;

  if (result.status !== 0 || !fs.existsSync(imagePath)) {
    throw new Error(`AI 补图失败：${output.trim() || '请检查 baoyu-image-gen 配置是否完成。'}`);
  }

  return {
    imagePath,
    prompt,
    source: 'ai-generated',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const title = process.argv[2];
  const summary = process.argv[3];
  if (!title || !summary) {
    console.error('Usage: bun generate-image.ts <title> <summary>');
    process.exit(1);
  }
  process.stdout.write(`${JSON.stringify(generateCoverImage(title, summary), null, 2)}\n`);
}
