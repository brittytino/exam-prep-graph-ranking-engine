export interface AIPrompt {
  system: string;
  user: string;
}

export interface Provider {
  name: 'GEMINI_FLASH' | 'GEMINI_PRO' | 'OPENROUTER' | 'ANTHROPIC';
  limit: number;
  fn: (prompt: AIPrompt) => Promise<string>;
}
