import { buildAssetFromInput } from './shared/media.ts';
import type { DetectInputOptions, DetectInputResult } from './shared/types.ts';

export function detectInput(options: DetectInputOptions): DetectInputResult {
  const assets = options.items
    .map((item) => buildAssetFromInput(item))
    .filter((asset) => asset.kind !== 'text' || (asset.rawText ?? '').trim().length > 0);
  return { assets };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = detectInput({ items: process.argv.slice(2) });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
