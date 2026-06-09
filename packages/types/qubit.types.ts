export interface QubitLedgerEntry {
  id: string;
  userId: string;
  amount: number;
  balance: number;
  type: 'EARN' | 'SPEND' | 'CONVERT' | 'EXPIRE';
  reason: string;
  refId?: string;
  idempotencyKey?: string;
  createdAt: Date;
}

export interface QubitTxInput {
  userId: string;
  amount: number;
  type: 'EARN' | 'SPEND' | 'CONVERT' | 'EXPIRE';
  reason: string;
  refId?: string;
  idempotencyKey?: string;
}
