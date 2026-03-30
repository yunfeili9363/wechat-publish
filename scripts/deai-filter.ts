const REPLACEMENTS: Array<[RegExp, string]> = [
  [/这篇草稿已经按公众号阅读习惯补齐了结构、过渡和媒体位置，方便直接预览后入草稿。/g, '这版内容已经整理顺了，拿去预览和发草稿都会更省事。'],
  [/首先/g, '先'],
  [/其次/g, '然后'],
  [/最后/g, '最后'],
  [/值得注意的是/g, '要注意的是'],
];

export function deAiFilter(text: string): string {
  let output = text;
  for (const [pattern, replacement] of REPLACEMENTS) {
    output = output.replace(pattern, replacement);
  }
  output = output.replace(/([。！？])\1+/g, '$1');
  return output;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const input = process.argv.slice(2).join(' ');
  process.stdout.write(`${deAiFilter(input)}\n`);
}
