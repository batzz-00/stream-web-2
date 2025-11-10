export interface WhepSession {
  id: string;
  currentLayer: string;
  sequenceNumber: number;
  timestamp: number;
  packetsWritten: number;
}

export interface VideoStream {
  rid: string;
  packetsReceived: number;
  lastKeyFrameSeen: string;
}

export interface StreamStatus {
  streamKey: string;
  firstSeenEpoch: number;
  audioPacketsReceived: number;
  videoStreams: VideoStream[];
  whepSessions: WhepSession[];
}

export interface StreamWithActivity extends StreamStatus {
  isActive: boolean;
}
