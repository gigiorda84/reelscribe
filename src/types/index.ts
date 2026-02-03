export interface SheetInfo {
  id: string;
  name: string;
  url: string;
}

export interface SheetData {
  headers: string[];
  rows: string[][];
  sheetName: string;
}

export interface ColumnMapping {
  linkColumn: number;
  transcriptColumn: number;
}

export interface ReelItem {
  rowIndex: number;
  url: string;
  transcript?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
}

export interface ProcessingJob {
  id: string;
  sheetId: string;
  sheetName: string;
  columnMapping: ColumnMapping;
  reels: ReelItem[];
  status: 'idle' | 'processing' | 'completed' | 'error';
  progress: number;
  startedAt?: Date;
  completedAt?: Date;
}

export interface TranscriptionResult {
  text: string;
  duration?: number;
  language?: string;
}
