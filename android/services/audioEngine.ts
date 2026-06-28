import { Audio } from 'expo-av';
import AudioRecord from 'react-native-audio-record';
import { detectPitch, findNearestString, CentsSmoothing } from './pitchDetector';

export type TunerUpdate = {
  frequency: number;
  noteName: string;
  stringIndex: number;
  cents: number;
  confidence: number;
};

type OnUpdateCallback = (update: TunerUpdate | null) => void;

const SAMPLE_RATE = 44100;
// 累積約 0.18 秒的樣本再做分析（低頻需要更長窗口）
const BUFFER_FRAMES = 8192;

export class AudioEngine {
  private onUpdate: OnUpdateCallback;
  private targetFrequencies: number[] = [];
  private noteNames: string[] = [];
  private smoothing = new CentsSmoothing(0.25);
  private isRunning = false;
  private pcmBuffer: number[] = [];

  constructor(onUpdate: OnUpdateCallback) {
    this.onUpdate = onUpdate;
  }

  setTargets(frequencies: number[], names: string[]) {
    this.targetFrequencies = frequencies;
    this.noteNames = names;
    this.smoothing.reset();
  }

  async start(): Promise<void> {
    if (this.isRunning) return;

    // 請求麥克風權限
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') return;

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    AudioRecord.init({
      sampleRate: SAMPLE_RATE,
      channels: 1,
      bitsPerSample: 16,
      audioSource: 6,   // Android: VOICE_RECOGNITION，雜訊較少
      wavFile: '',
    });

    this.pcmBuffer = [];
    this.isRunning = true;

    AudioRecord.on('data', (base64Chunk: string) => {
      if (!this.isRunning) return;
      this.handlePCMChunk(base64Chunk);
    });

    AudioRecord.start();
  }

  private handlePCMChunk(base64: string) {
    // Base64 → Int16 PCM → Float32
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const int16 = new Int16Array(bytes.buffer);
    for (let i = 0; i < int16.length; i++) {
      this.pcmBuffer.push(int16[i] / 32768.0);
    }

    // 累積夠多樣本後做分析
    if (this.pcmBuffer.length >= BUFFER_FRAMES) {
      const frame = new Float32Array(this.pcmBuffer.splice(0, BUFFER_FRAMES));
      this.analyze(frame);
    }
  }

  private analyze(frame: Float32Array) {
    if (this.targetFrequencies.length === 0) return;

    // 訊號強度檢查（避免靜音時亂跳）
    let rms = 0;
    for (let i = 0; i < frame.length; i++) rms += frame[i] * frame[i];
    rms = Math.sqrt(rms / frame.length);
    if (rms < 0.005) {
      this.onUpdate(null);
      return;
    }

    const result = detectPitch(frame, SAMPLE_RATE);
    if (!result || result.confidence < 0.5) {
      this.onUpdate(null);
      return;
    }

    const { index, cents } = findNearestString(result.frequency, this.targetFrequencies);
    const smoothedCents = this.smoothing.update(cents);

    this.onUpdate({
      frequency: result.frequency,
      noteName: this.noteNames[index],
      stringIndex: index,
      cents: Math.round(smoothedCents * 10) / 10,
      confidence: result.confidence,
    });
  }

  async stop(): Promise<void> {
    if (!this.isRunning) return;
    this.isRunning = false;
    try { AudioRecord.stop(); } catch {}
    this.pcmBuffer = [];
    this.smoothing.reset();
    this.onUpdate(null);
  }
}
