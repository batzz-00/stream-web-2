export class WhepClient {
  private peerConnection: RTCPeerConnection | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private onSignalCallback?: () => void;
  private onErrorCallback?: (error: Error) => void;

  constructor() {
    this.peerConnection = new RTCPeerConnection();
    this.setupPeerConnection();
  }

  private setupPeerConnection() {
    if (!this.peerConnection) return;

    this.peerConnection.ontrack = (event: RTCTrackEvent) => {
      if (this.videoElement && event.streams[0]) {
        this.videoElement.srcObject = event.streams[0];
      }
    };

    this.peerConnection.addTransceiver('audio', { direction: 'recvonly' });
    this.peerConnection.addTransceiver('video', { direction: 'recvonly' });
  }

  setVideoElement(element: HTMLVideoElement) {
    this.videoElement = element;
    const handlePlaying = () => {
      if (this.onSignalCallback) {
        this.onSignalCallback();
      }
    };
    element.addEventListener('playing', handlePlaying);
  }

  onSignal(callback: () => void) {
    this.onSignalCallback = callback;
  }

  onError(callback: (error: Error) => void) {
    this.onErrorCallback = callback;
  }

  async connect(streamKey: string, apiUrl: string) {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    try {
      const offer = await this.peerConnection.createOffer();

      if (offer.sdp) {
        offer.sdp = offer.sdp.replace('useinbandfec=1', 'useinbandfec=1;stereo=1');
      }

      await this.peerConnection.setLocalDescription(offer);

      const response = await fetch(`${apiUrl}/whep`, {
        method: 'POST',
        body: offer.sdp,
        headers: {
          'Authorization': `Bearer ${streamKey}`,
          'Content-Type': 'application/sdp',
        },
      });

      if (response.status !== 201) {
        throw new Error(`WHEP endpoint returned ${response.status}`);
      }

      const answer = await response.text();
      await this.peerConnection.setRemoteDescription({
        sdp: answer,
        type: 'answer',
      });
    } catch (error) {
      if (this.onErrorCallback) {
        this.onErrorCallback(error instanceof Error ? error : new Error(String(error)));
      }
      throw error;
    }
  }

  close() {
    this.peerConnection?.close();
    this.peerConnection = null;
    this.videoElement = null;
    this.onSignalCallback = undefined;
    this.onErrorCallback = undefined;
  }
}
