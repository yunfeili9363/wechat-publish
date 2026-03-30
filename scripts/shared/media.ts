import fs from 'node:fs';
import path from 'node:path';
import type { InputAsset } from './types.ts';

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.m4v']);
const TEXT_EXTENSIONS = new Set(['.md', '.markdown', '.txt']);

export function isImageFile(filePath: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

export function isVideoFile(filePath: string): boolean {
  return VIDEO_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

export function isTextFile(filePath: string): boolean {
  return TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

export function readTextAsset(filePath: string): InputAsset {
  return {
    kind: 'text',
    path: filePath,
    rawText: fs.readFileSync(filePath, 'utf-8'),
  };
}

export function buildAssetFromInput(item: string): InputAsset {
  if (/^https?:\/\//i.test(item.trim())) {
    return {
      kind: 'url',
      rawText: item.trim(),
    };
  }

  const maybePath = path.resolve(item);
  if (fs.existsSync(maybePath)) {
    if (isImageFile(maybePath)) return { kind: 'image', path: maybePath };
    if (isVideoFile(maybePath)) return { kind: 'video', path: maybePath };
    if (isTextFile(maybePath)) return readTextAsset(maybePath);
  }

  return {
    kind: 'text',
    rawText: item.trim(),
  };
}

export function countScreenshotLikeImages(assets: InputAsset[]): number {
  return assets.filter((asset) => asset.kind === 'image' && /screenshot|shot|截图|pasted image/i.test(asset.path ?? '')).length;
}
