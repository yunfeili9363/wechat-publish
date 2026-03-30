import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type PreflightResult = {
  ok: boolean;
  summary: string;
  rawOutput: string;
};

function scriptsDir(): string {
  return path.dirname(fileURLToPath(import.meta.url));
}

function ensureLocalDependencies(): void {
  const dir = scriptsDir();
  if (fs.existsSync(path.join(dir, 'node_modules', 'baoyu-chrome-cdp'))) return;
  const install = spawnSync('bun', ['install'], {
    cwd: dir,
    encoding: 'utf-8',
  });
  if (install.status !== 0) {
    throw new Error(`Failed to install wechat-publish script dependencies: ${install.stderr ?? install.stdout}`);
  }
}

function externalScriptPath(): string {
  return path.join(scriptsDir(), 'check-permissions.ts');
}

export function runPreflightCheck(): PreflightResult {
  ensureLocalDependencies();
  const scriptPath = externalScriptPath();
  const result = spawnSync('bun', [scriptPath], { encoding: 'utf-8' });
  const rawOutput = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();

  if (result.status === 0) {
    return {
      ok: true,
      summary: '浏览器发布环境检查通过，可以继续写入公众号草稿箱。',
      rawOutput,
    };
  }

  if (/Chrome/i.test(rawOutput)) {
    return { ok: false, summary: '未检测到可用浏览器，请先安装 Chrome 后再试。', rawOutput };
  }

  return {
    ok: false,
    summary: '当前浏览器发布环境还没准备好，请先检查 Chrome、剪贴板和无障碍权限。',
    rawOutput,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.write(`${JSON.stringify(runPreflightCheck(), null, 2)}\n`);
}
