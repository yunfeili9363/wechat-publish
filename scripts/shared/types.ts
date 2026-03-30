export type InputAsset = {
  kind: 'text' | 'image' | 'video' | 'url';
  path?: string;
  rawText?: string;
  caption?: string;
};

export type ArticleIntent =
  | 'polish_existing_article'
  | 'compose_from_materials'
  | 'ghostwrite_from_notes';

export type LayoutType =
  | 'article'
  | 'image_story'
  | 'case_study'
  | 'mixed_media';

export type SectionMedia = {
  kind: 'image' | 'video';
  path: string;
  caption?: string;
};

export type ArticleSection = {
  heading?: string;
  paragraphs: string[];
  media: SectionMedia[];
};

export type ArticleDraft = {
  intent: ArticleIntent;
  layout: LayoutType;
  title: string;
  summary: string;
  author?: string;
  bodyMarkdown: string;
  sections: ArticleSection[];
  coverImage?: string;
  sourceAssets: InputAsset[];
};

export type DetectInputOptions = {
  items: string[];
};

export type DetectInputResult = {
  assets: InputAsset[];
};

export type ClassificationSignals = {
  textLength: number;
  imageCount: number;
  videoCount: number;
  hasStructuredHeadings: boolean;
  hasExistingParagraphs: boolean;
};

export type ClassificationResult = {
  intent: ArticleIntent;
  route: 'direct_article' | 'outline_first';
  reason: string;
};

export type LayoutSignals = {
  imageCount: number;
  videoCount: number;
  textLength: number;
  screenshotLikeImageCount: number;
  caseSignalCount: number;
};

export type LayoutChoice = {
  layout: LayoutType;
  reason: string;
};

export type PublishConfig = {
  default_mode: 'browser';
  default_account: string;
  default_author: string;
  default_theme: string;
  default_preview_before_publish: boolean;
  default_style: string;
  need_open_comment: boolean;
  only_fans_can_comment: boolean;
  accounts: Array<{
    name: string;
    alias: string;
    publish_mode: 'browser';
    chrome_profile_path: string;
  }>;
};

export type StyleProfile = {
  name: string;
  tone: 'technical' | 'casual' | 'product' | 'general';
  sentenceStyle: 'short' | 'mixed' | 'long';
  paragraphStyle: 'compact' | 'mixed' | 'expanded';
  commonPhrases: string[];
  summary: string;
  sourceSamplePaths: string[];
};
