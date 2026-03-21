export interface SessionData {
  id: number;
  startTime: number;
  endTime: number;
  duration: string;
  avgPitch: number;
  maxPitch: number;
  note: string;
}

export interface RankingEntry {
  pitch: number;
  note: string;
  timestamp: number;
}

export type MicState = 'idle' | 'requesting' | 'granted' | 'denied' | 'error';
export type RecordingState = 'idle' | 'requesting-mic' | 'recording' | 'processing' | 'done';
