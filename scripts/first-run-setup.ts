import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { readConfig } from './shared/config.ts';
import { saveWechatPublishConfig } from './save-config.ts';

async function run(): Promise<void> {
  const existing = readConfig();
  if (existing) {
    output.write(`配置已存在：${JSON.stringify(existing, null, 2)}\n`);
    return;
  }

  const rl = readline.createInterface({ input, output });
  const author = (await rl.question('默认作者名（可留空）：')).trim();
  const accountName = (await rl.question('默认公众号名称（默认：主公众号）：')).trim() || '主公众号';
  const accountAlias = (await rl.question('默认账号别名（默认：main）：')).trim() || 'main';
  const theme = (await rl.question('默认主题（默认：default）：')).trim() || 'default';
  const preview = (await rl.question('是否默认先预览后发布？(y/N)：')).trim().toLowerCase() === 'y';
  const style = (await rl.question('默认写作风格名（默认：general）：')).trim() || 'general';
  const chromeProfile = (await rl.question('Chrome profile 路径（可留空）：')).trim();
  rl.close();

  const saved = saveWechatPublishConfig({
    default_author: author,
    default_account: accountAlias,
    default_theme: theme,
    default_preview_before_publish: preview,
    default_style: style,
    accounts: [
      {
        name: accountName,
        alias: accountAlias,
        publish_mode: 'browser',
        chrome_profile_path: chromeProfile,
      },
    ],
  });

  output.write(`配置已保存到 ~/.codex-tools/wechat-publish/config.json\n${JSON.stringify(saved, null, 2)}\n`);
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
