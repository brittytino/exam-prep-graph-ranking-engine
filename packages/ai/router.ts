import { AIClient } from './index';

export class AIRouter {
  private client: AIClient;

  constructor() {
    this.client = new AIClient();
  }

  async route(prompt: string) {
    return this.client.generateText(prompt);
  }
}
