import type { ArticleDraft } from './shared/types.ts';

export function renderPreview(draft: ArticleDraft, publishAfterConfirm = true): string {
  const lines: string[] = [
    `标题：${draft.title}`,
    '',
    `摘要：${draft.summary}`,
    '',
    `结构：${draft.layout}`,
    '',
    '提纲预览：',
  ];

  draft.sections.forEach((section, index) => {
    const mediaSummary = section.media.length > 0
      ? `（媒体 ${section.media.map((media) => media.kind).join(' / ')}）`
      : '';
    lines.push(`${index + 1}. ${section.heading ?? `第 ${index + 1} 部分`} ${mediaSummary}`.trim());
  });

  lines.push('');
  lines.push(publishAfterConfirm ? '当前流程会继续进入公众号草稿箱。' : '当前为预览模式，不会自动发布。');
  return lines.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  throw new Error('render-preview.ts is intended to be imported by the skill orchestrator.');
}
