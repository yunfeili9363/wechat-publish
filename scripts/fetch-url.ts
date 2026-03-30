import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export type FetchedUrlMaterial = {
  url: string;
  markdownPath: string;
  markdownText: string;
};

function externalScript(): string {
  return path.join(os.homedir(), '.agents', 'skills', 'baoyu-url-to-markdown', 'scripts', 'main.ts');
}

export function fetchUrlMaterial(url: string): FetchedUrlMaterial {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-publish-url-'));
  const script = externalScript();
  const result = spawnSync('bun', [script, url, '--output-dir', outputDir], {
    encoding: 'utf-8',
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;

  if (result.status !== 0) {
    throw new Error(`URL 素材抓取失败：${output.trim() || '请检查链接是否可访问，以及 baoyu-url-to-markdown 配置是否完成。'}`);
  }

  const savedMatch = output.match(/Saved:\s+(.+\.md)/);
  const markdownPath = savedMatch?.[1]?.trim();
  if (!markdownPath || !fs.existsSync(markdownPath)) {
    throw new Error('URL 已抓取，但没有找到生成的 markdown 文件。');
  }

  return {
    url,
    markdownPath,
    markdownText: fs.readFileSync(markdownPath, 'utf-8'),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const url = process.argv[2];
  if (!url) {
    console.error('Usage: bun fetch-url.ts <url>');
    process.exit(1);
  }
  process.stdout.write(`${JSON.stringify(fetchUrlMaterial(url), null, 2)}\n`);
}
