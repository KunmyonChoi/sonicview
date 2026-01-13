export class AudioAnalyzer {
  constructor() {
    this.audioContext = null;
    this.sourceNode = null;
    this.analyserNode = null;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  async loadAudio(file) {
    this.init();

    // Stop previous buffer if playing
    if (this.sourceNode) {
      this.sourceNode.stop();
    }

    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

    // Calculate metadata
    const duration = audioBuffer.duration;
    const sampleRate = audioBuffer.sampleRate;
    const numberOfChannels = audioBuffer.numberOfChannels;
    // Estimate bitrate: (file size * 8) / duration / 1000 => kbps
    const bitRate = Math.round((file.size * 8) / duration / 1000);

    // Format size
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);

    // Attempt to parse container/codec from type
    const mime = file.type || 'unknown/unknown';
    const container = mime.split('/')[1]?.toUpperCase() || 'UNKNOWN';
    let codec = container; // Default fallback

    if (container === 'MPEG') codec = 'MP3';
    if (container === 'WAV') codec = 'PCM';
    if (container === 'OGG') codec = 'VORBIS';
    if (container === 'MP4' || container === 'M4A') codec = 'AAC';

    return {
      buffer: audioBuffer,
      metadata: {
        duration,
        sampleRate,
        numberOfChannels,
        bitRate,
        fileSize: sizeMB,
        container,
        codec,
        type: file.type
      }
    };
  }

  play(audioBuffer) {
    this.init();

    // Stop previous if any
    this.stop();

    this.sourceNode = this.audioContext.createBufferSource();
    this.sourceNode.buffer = audioBuffer;

    this.analyserNode = this.audioContext.createAnalyser();
    this.analyserNode.fftSize = 2048;

    this.sourceNode.connect(this.analyserNode);
    this.analyserNode.connect(this.audioContext.destination);

    this.sourceNode.onended = () => {
      // Optional: handle end of playback
    }

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    this.sourceNode.start(0);
  }

  restart(audioBuffer) {
    this.play(audioBuffer);
  }

  getFrequencyData() {
    if (!this.analyserNode) return null;

    const bufferLength = this.analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyserNode.getByteFrequencyData(dataArray);

    return dataArray;
  }

  stop() {
    if (this.sourceNode) {
      this.sourceNode.stop();
      this.sourceNode = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      // this.audioContext.close(); // Don't close, just suspend or leave open for reuse
      this.audioContext.suspend();
    }
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}

export const audioAnalyzer = new AudioAnalyzer();
