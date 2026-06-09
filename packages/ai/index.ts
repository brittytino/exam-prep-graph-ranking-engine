export class AIClient {
  constructor() {}
  
  async generateText(prompt: string): Promise<string> {
    return 'Generated text for: ' + prompt;
  }
}
