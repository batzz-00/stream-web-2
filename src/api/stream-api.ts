import type { StreamStatus, StreamWithActivity } from '../types/stream';

export class StreamApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async getStreamStatus(): Promise<StreamWithActivity[]> {
    try {
      const response = await fetch(`${this.baseUrl}/status`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: StreamStatus[] = await response.json();

      return data.map(stream => ({
        ...stream,
        isActive: stream.videoStreams.length > 0 || stream.audioPacketsReceived > 0,
      }));
    } catch (error) {
      console.error('Failed to fetch stream status:', error);
      throw error;
    }
  }

  getStreamUrl(streamKey: string): string {
    return `${this.baseUrl}/stream/${streamKey}`;
  }
}
