export type AuditMode = 'profile' | 'photo';
export type PhotoTarget = 'avatar' | 'feed';
export type ColorTemperature = 'fria' | 'neutra' | 'quente';

export interface PixelMetrics {
  dominantColors: string[];
  brightness: number;
  saturation: number;
  contrast: number;
  temperature: ColorTemperature;
}

export interface Sabotager {
  problem: string;
  impact: string;
  fix: string;
}

export interface CompositionGuide {
  background: string;
  lighting: string;
  framing: string;
}

export interface StateComparison {
  vibe: string;
  dominantColors: string[];
  contentSummary: string;
}

export interface BeforeAfterComparison {
  current: StateComparison;
  desired: StateComparison;
}

export interface AestheticAnalysis {
  styleName: string;
  backgroundQuality: string;
  vibeSummary: string;
}

export interface Diagnostic {
  mode: AuditMode;
  photoTarget: PhotoTarget | null;
  alignmentScore: number;
  currentTransmits: string[];
  desiredTransmits: string[];
  currentColors: string[];
  recommendedColors: string[];
  colorInstructions: string;
  strengths: string[];
  sabotagers: Sabotager[];
  compositionGuide: CompositionGuide;
  photoToKeep: string[];
  photosToArchive: string[];
  actionChecklist: string[];
  metrics: PixelMetrics;
  beforeAfterComparison: BeforeAfterComparison;
  aestheticAnalysis: AestheticAnalysis;
}

export interface AnalyzePayload {
  mode: AuditMode;
  photoTarget?: PhotoTarget;
  objectiveChips: string[];
  objectiveText: string;
  images: string[];
  metrics: PixelMetrics;
}