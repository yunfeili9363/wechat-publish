import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { PublishConfig } from './types.ts';

export const CONFIG_DIR = path.join(os.homedir(), '.codex-tools', 'wechat-publish');
export const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');

export function defaultConfig(): PublishConfig {
  return {
    default_mode: 'browser',
    default_account: 'main',
    default_author: '',
    default_theme: 'default',
    default_preview_before_publish: false,
    default_style: 'general',
    need_open_comment: true,
    only_fans_can_comment: false,
    accounts: [
      {
        name: '主公众号',
        alias: 'main',
        publish_mode: 'browser',
        chrome_profile_path: '',
      },
    ],
  };
}

export function ensureConfigDir(): void {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

export function readConfig(): PublishConfig | null {
  if (!fs.existsSync(CONFIG_PATH)) return null;
  const parsed = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8')) as Partial<PublishConfig>;
  return {
    ...defaultConfig(),
    ...parsed,
    accounts: parsed.accounts && parsed.accounts.length > 0 ? parsed.accounts.map((account) => ({
      publish_mode: 'browser',
      chrome_profile_path: '',
      ...account,
    })) : defaultConfig().accounts,
  };
}

export function saveConfig(config: PublishConfig): PublishConfig {
  ensureConfigDir();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  return config;
}
