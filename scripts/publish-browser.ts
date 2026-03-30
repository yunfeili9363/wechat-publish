import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { ArticleDraft } from './shared/types.ts';
import { readConfig } from './shared/config.ts';

function resolvePublisherScript(): string {
  return path.join(path.dirname(fileURLToPath(import.meta.url)), 'wechat-article.ts');
}

function resolveExternalPublisherScript(): string {
  return path.join(os.homedir(), '.agents', 'skills', 'baoyu-post-to-wechat', 'scripts', 'wechat-article.ts');
}

function ensureLocalDependencies(): void {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  if (fs.existsSync(path.join(dir, 'node_modules', 'baoyu-chrome-cdp'))) return;
  const install = spawnSync('bun', ['install'], {
    cwd: dir,
    encoding: 'utf-8',
  });
  if (install.status !== 0) {
    throw new Error(`Failed to install wechat-publish script dependencies: ${install.stderr ?? install.stdout}`);
  }
}

function writeDraftMarkdown(draft: ArticleDraft): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-publish-draft-'));
  const filePath = path.join(dir, 'article.md');
  const frontmatter = [
    '---',
    `title: "${draft.title.replace(/"/g, '\\"')}"`,
    `summary: "${draft.summary.replace(/"/g, '\\"')}"`,
    draft.author ? `author: "${draft.author.replace(/"/g, '\\"')}"` : '',
    '---',
    '',
  ].filter(Boolean).join('\n');
  fs.writeFileSync(filePath, `${frontmatter}${draft.bodyMarkdown}\n`);
  return filePath;
}

export function publishDraftInBrowser(draft: ArticleDraft): { ok: boolean; summary: string; command: string[] } {
  const config = readConfig();
  const theme = config?.default_theme ?? 'default';
  const markdownPath = writeDraftMarkdown(draft);
  const externalScriptPath = resolveExternalPublisherScript();

  if (fs.existsSync(externalScriptPath)) {
    const externalCommand = ['bun', externalScriptPath, '--markdown', markdownPath, '--theme', theme, '--submit'];
    const externalResult = spawnSync(externalCommand[0], externalCommand.slice(1), { encoding: 'utf-8' });
    const externalOutput = `${externalResult.stdout ?? ''}${externalResult.stderr ?? ''}`;

    if (externalResult.status === 0) {
      return {
        ok: true,
        summary: '文章已经通过 baoyu-post-to-wechat 保存到公众号草稿箱。',
        command: externalCommand,
      };
    }

    if (/Please scan QR code|Not logged in/i.test(externalOutput)) {
      return {
        ok: false,
        summary: '请在打开的公众号后台页面扫码登录，我会继续完成发稿。',
        command: externalCommand,
      };
    }
  }

  ensureLocalDependencies();
  const scriptPath = resolvePublisherScript();
  const command = ['bun', scriptPath, '--markdown', markdownPath, '--theme', theme, '--submit'];
  const result = spawnSync(command[0], command.slice(1), { encoding: 'utf-8' });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;

  if (result.status === 0) {
    return {
      ok: true,
      summary: '文章已经保存到公众号草稿箱。',
      command,
    };
  }

  if (/Please scan QR code|Not logged in/i.test(output)) {
    return {
      ok: false,
      summary: '请在打开的公众号后台页面扫码登录，我会继续完成发稿。',
      command,
    };
  }

  return {
    ok: false,
    summary: '浏览器发布失败，请检查登录状态、图片路径和公众号编辑器页面是否正常。',
    command,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  throw new Error('publish-browser.ts is intended to be imported by the skill orchestrator.');
}
