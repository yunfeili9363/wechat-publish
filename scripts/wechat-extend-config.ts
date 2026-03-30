import { readConfig } from './shared/config.ts';

export interface WechatAccount {
  name: string;
  alias: string;
  default?: boolean;
  default_publish_method?: string;
  default_author?: string;
  need_open_comment?: number;
  only_fans_can_comment?: number;
  app_id?: string;
  app_secret?: string;
  chrome_profile_path?: string;
}

export interface WechatExtendConfig {
  default_theme?: string;
  default_color?: string;
  default_publish_method?: string;
  default_author?: string;
  need_open_comment?: number;
  only_fans_can_comment?: number;
  chrome_profile_path?: string;
  accounts?: WechatAccount[];
}

export interface ResolvedAccount {
  name?: string;
  alias?: string;
  default_publish_method?: string;
  default_author?: string;
  need_open_comment: number;
  only_fans_can_comment: number;
  app_id?: string;
  app_secret?: string;
  chrome_profile_path?: string;
}

export function loadWechatExtendConfig(): WechatExtendConfig {
  const config = readConfig();
  if (!config) return {};

  return {
    default_theme: config.default_theme,
    default_publish_method: config.default_mode,
    default_author: config.default_author,
    need_open_comment: config.need_open_comment ? 1 : 0,
    only_fans_can_comment: config.only_fans_can_comment ? 1 : 0,
    accounts: config.accounts.map((account, index) => ({
      name: account.name,
      alias: account.alias,
      default: index === 0 || account.alias === config.default_account,
      default_publish_method: account.publish_mode,
      default_author: config.default_author,
      need_open_comment: config.need_open_comment ? 1 : 0,
      only_fans_can_comment: config.only_fans_can_comment ? 1 : 0,
      chrome_profile_path: account.chrome_profile_path || undefined,
    })),
  };
}

export function resolveAccount(config: WechatExtendConfig, alias?: string): ResolvedAccount {
  const account = config.accounts?.find((item) => item.alias === alias)
    ?? config.accounts?.find((item) => item.default)
    ?? config.accounts?.[0];

  return {
    name: account?.name,
    alias: account?.alias,
    default_publish_method: account?.default_publish_method ?? config.default_publish_method,
    default_author: account?.default_author ?? config.default_author,
    need_open_comment: account?.need_open_comment ?? config.need_open_comment ?? 1,
    only_fans_can_comment: account?.only_fans_can_comment ?? config.only_fans_can_comment ?? 0,
    chrome_profile_path: account?.chrome_profile_path ?? config.chrome_profile_path,
  };
}
