export interface TestAttempt {
  id: string;
  sessionId: string;
  score: number;
  [key: string]: any;
}

export interface FlashChallenge {
  id: string;
  date: Date;
  questions: any;
  opensAt: Date;
  closesAt: Date;
}
