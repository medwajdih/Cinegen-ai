export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export interface VideoState {
  isLoading: boolean;
  isGenerating: boolean;
  videoUrl: string | null;
  error: string | null;
  progressMessage: string;
}

export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16'
}

export enum Resolution {
  HD = '720p',
  FHD = '1080p'
}

export type MediaType = 'video' | 'image';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}