import fs from 'node:fs';
import path from 'node:path';
import type { StyleProfile } from './shared/types.ts';

function bucketSentenceStyle(avgLength: number): StyleProfile['sentenceStyle'] {
  if (avgLength <= 18) return 'short';
  if (avgLength <= 32) return 'mixed';
  return 'long';
}

function bucketParagraphStyle(avgLength: number): StyleProfile['paragraphStyle'] {
  if (avgLength <= 60) return 'compact';
  if (avgLength <= 120) return 'mixed';
  return 'expanded';
}

function detectTone(text: string): StyleProfile['tone'] {
  if (/产品|用户|功能|体验|增长/.test(text)) return 'product';
  if (/技术|架构|代码|系统|接口|自动化/.test(text)) return 'technical';
  if (/日常|今天|最近|分享|感受/.test(text)) return 'casual';
  return 'general';
}

export function analyzeStyle(samplePaths: string[], styleName = 'custom'): StyleProfile {
  const text = samplePaths
    .map((samplePath) => fs.readFileSync(path.resolve(samplePath), 'utf-8'))
    .join('\n');
  const sentences = text.split(/[。！？!?]/).map((part) => part.trim()).filter(Boolean);
  const paragraphs = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const avgSentenceLength = sentences.length > 0 ? sentences.reduce((sum, item) => sum + item.length, 0) / sentences.length : 0;
  const avgParagraphLength = paragraphs.length > 0 ? paragraphs.reduce((sum, item) => sum + item.length, 0) / paragraphs.length : 0;
  const phraseCounts = new Map<string, number>();
  for (const phrase of text.match(/[\u4e00-\u9fa5A-Za-z]{4,8}/g) ?? []) {
    phraseCounts.set(phrase, (phraseCounts.get(phrase) ?? 0) + 1);
  }
  const commonPhrases = [...phraseCounts.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([phrase]) => phrase);

  return {
    name: styleName,
    tone: detectTone(text),
    sentenceStyle: bucketSentenceStyle(avgSentenceLength),
    paragraphStyle: bucketParagraphStyle(avgParagraphLength),
    commonPhrases,
    summary: `语气偏${detectTone(text)}，句子长度${bucketSentenceStyle(avgSentenceLength)}，段落组织${bucketParagraphStyle(avgParagraphLength)}。`,
    sourceSamplePaths: samplePaths.map((samplePath) => path.resolve(samplePath)),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const styleName = args[0] || 'custom';
  const samplePaths = args.slice(1);
  process.stdout.write(`${JSON.stringify(analyzeStyle(samplePaths, styleName), null, 2)}\n`);
}
