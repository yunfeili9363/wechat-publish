import type { ClassificationResult, ClassificationSignals } from './shared/types.ts';

export function classifyTask(signals: ClassificationSignals): ClassificationResult {
  if (signals.textLength >= 600 && (signals.hasStructuredHeadings || signals.hasExistingParagraphs)) {
    return {
      intent: 'polish_existing_article',
      route: 'direct_article',
      reason: '输入已经接近完整文章，优先做润色和排版。',
    };
  }

  if (signals.textLength <= 160 && !signals.hasStructuredHeadings && !signals.hasExistingParagraphs) {
    return {
      intent: 'ghostwrite_from_notes',
      route: 'outline_first',
      reason: '输入更像零散笔记，需要整理成完整文章。',
    };
  }

  return {
    intent: 'compose_from_materials',
    route: signals.textLength < 260 ? 'outline_first' : 'direct_article',
    reason: '输入包含一定素材基础，适合整理成完整公众号文章。',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [textLength = '0', imageCount = '0', videoCount = '0', hasStructuredHeadings = '0', hasExistingParagraphs = '0'] = process.argv.slice(2);
  const result = classifyTask({
    textLength: Number(textLength),
    imageCount: Number(imageCount),
    videoCount: Number(videoCount),
    hasStructuredHeadings: hasStructuredHeadings === '1',
    hasExistingParagraphs: hasExistingParagraphs === '1',
  });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
