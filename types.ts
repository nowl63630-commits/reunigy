export interface UploadedImage {
  file: File;
  previewUrl: string;
  base64: string; // Raw base64 without prefix
  mimeType: string;
}

export type GenerationStatus = 'idle' | 'generating' | 'success' | 'error';

export interface GenerationResult {
  imageUrl?: string;
  text?: string;
}