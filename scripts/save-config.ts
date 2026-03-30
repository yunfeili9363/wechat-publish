import { saveConfig } from './shared/config.ts';
import type { PublishConfig } from './shared/types.ts';

export function saveWechatPublishConfig(partial: Partial<PublishConfig>): PublishConfig {
  const config = saveConfig({
    default_mode: 'browser',
    default_account: partial.default_account ?? 'main',
    default_author: partial.default_author ?? '',
    default_theme: partial.default_theme ?? 'default',
    default_preview_before_publish: partial.default_preview_before_publish ?? false,
    default_style: partial.default_style ?? 'general',
    need_open_comment: partial.need_open_comment ?? true,
    only_fans_can_comment: partial.only_fans_can_comment ?? false,
    accounts: partial.accounts ?? [
      {
        name: partial.default_account ?? '主公众号',
        alias: partial.default_account ?? 'main',
        publish_mode: 'browser',
        chrome_profile_path: '',
      },
    ],
  });
  return config;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const payload = process.argv[2] ? JSON.parse(process.argv[2]) as Partial<PublishConfig> : {};
  process.stdout.write(`${JSON.stringify(saveWechatPublishConfig(payload), null, 2)}\n`);
}
