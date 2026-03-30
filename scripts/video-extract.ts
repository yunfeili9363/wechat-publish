import fs from 'node:fs';
import path from 'node:path';

export type VideoExtractResult = {
  videoPath: string;
  transcriptText: string;
  source: 'sidecar-text' | 'placeholder';
};

export function extractVideoMaterial(videoPath: string): VideoExtractResult {
  const resolved = path.resolve(videoPath);
  const sidecar = resolved.replace(/\.(mp4|mov|m4v)$/i, '.txt');
  if (fs.existsSync(sidecar)) {
    return {
      videoPath: resolved,
      transcriptText: fs.readFileSync(sidecar, 'utf-8'),
      source: 'sidecar-text',
    };
  }

  return {
    videoPath: resolved,
    transcriptText: `这里有一段视频素材：${path.basename(resolved)}。v2 预留了视频转文字接口，当前可先根据文件名和上下文插入视频说明。`,
    source: 'placeholder',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: bun video-extract.ts <video_path>');
    process.exit(1);
  }
  process.stdout.write(`${JSON.stringify(extractVideoMaterial(filePath), null, 2)}\n`);
}
