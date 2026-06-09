export interface QuestionUploadBatch {
  id: string;
  creatorId: string;
  sourceType: 'MANUAL' | 'EXCEL_UPLOAD' | 'OCR_UPLOAD' | 'AI_GENERATED' | 'VIDEO_EXTRACTED';
  originalFile?: string;
  status: 'PROCESSING' | 'REVIEW' | 'APPROVED' | 'PARTIAL' | 'FAILED';
  totalExtracted: number;
  totalApproved: number;
  totalDuplicates: number;
  totalRejected: number;
  processingLog?: any;
}

export interface RawQuestion {
  textEn: string;
  textTa: string;
  optionsEn: string[];
  optionsTa: string[];
  answerIndex: number;
  [key: string]: any;
}
