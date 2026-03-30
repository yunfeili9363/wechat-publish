import type { LayoutChoice, LayoutSignals } from './shared/types.ts';

export function chooseLayout(signals: LayoutSignals): LayoutChoice {
  if (signals.videoCount > 0) {
    return { layout: 'mixed_media', reason: '素材中包含视频，优先采用图文视频混排结构。' };
  }

  if (signals.caseSignalCount >= 2) {
    return { layout: 'case_study', reason: '文本呈现明显案例信号，优先采用案例结构。' };
  }

  if (signals.imageCount >= 4 || signals.screenshotLikeImageCount >= 3) {
    return { layout: 'image_story', reason: '图片或截图较多，更适合逐图拆解。' };
  }

  return { layout: 'article', reason: '长文本为主，图片作为辅助说明。' };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [imageCount = '0', videoCount = '0', textLength = '0', screenshotLikeImageCount = '0', caseSignalCount = '0'] = process.argv.slice(2);
  const result = chooseLayout({
    imageCount: Number(imageCount),
    videoCount: Number(videoCount),
    textLength: Number(textLength),
    screenshotLikeImageCount: Number(screenshotLikeImageCount),
    caseSignalCount: Number(caseSignalCount),
  });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
