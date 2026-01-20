/**
 * Gamma API Type Definitions
 *
 * These types define the structure of requests and responses
 * for the Gamma API v1.0 integration.
 */

export interface GammaTheme {
  id: string;
  name: string;
  type: 'standard' | 'custom';
  colorKeywords?: string[];
  toneKeywords?: string[];
}

export interface GenerationRequest {
  inputText: string;
  textMode: 'preserve' | 'generate' | 'condense';
  format: 'presentation' | 'document' | 'webpage' | 'social';
  themeId: string;
  numCards?: number;
  exportAs?: 'pptx' | 'pdf';
  cardOptions?: {
    dimensions?: 'fluid' | '16x9' | '4x3';
  };
  textOptions?: {
    tone?: string;
    audience?: string;
    amount?: 'brief' | 'medium' | 'detailed' | 'extensive';
    language?: string;
  };
}

export interface GenerationResponse {
  generationId: string;
}

export interface GenerationStatus {
  generationId: string;
  status: 'pending' | 'completed' | 'failed';
  gammaUrl?: string;
  credits?: {
    deducted: number;
    remaining: number;
  };
  exports?: {
    pptx?: string;
    pdf?: string;
  };
  error?: {
    message: string;
    statusCode: number;
  };
}

export interface WizardConfig {
  numCards: number;
  dimensions: 'fluid' | '16x9' | '4x3';
  tone: string;
  audience: string;
  themeId: string;
}

export interface ApiError {
  error: string;
  statusCode?: number;
}
