export interface Character {
  id: string;
  name: string;
  image: string | null; // Base64 string
  mimeType: string;
  isSelected: boolean;
}

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | 'Custom';

export interface GeneratedImage {
  id: string;
  prompt: string;
  imageUrl: string;
  timestamp: Date;
  index: number; // 1-based index for naming
  isLoading?: boolean; // Track individual regeneration status
}

export interface GenerationStatus {
  isGenerating: boolean;
  currentStep: number;
  totalSteps: number;
  error?: string;
}