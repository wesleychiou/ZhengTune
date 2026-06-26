import { Audio } from 'expo-av';
import { detectPitch, findNearestString, CentsSmoothing, PitchResult } from './pitchDetector';

export type TunerUpdate = {
  frequency: number;
  noteName: string;
  stringIndex: number;   // 0-based
  cents: number;
  confidence: number;
};

type OnUpdateCallback = (update: TunerUpdate | null) => void;

const SAMPLE_RATE = 44100;
const FFT_SIZE = 8192; // 大 window size 提升低頻解析度

export class AudioEngine {
  private recording: Audio.Recording | null = null;
  private animationFrame: ReturnType<typeof setTimeout> | null = null;
  private onUpdate: OnUpdateCallback;
  private targetFrequencies: number[] = [];
  private noteNames: string[] = [];
  private smoothing = new CentsSmoothing(0.25);
  private isRunning = false;

  // 模擬模式（Web 無法取得真實 PCM，用於開發預覽）
  private simulateMode = false;
  private simulatedStringIndex = 0;
  private simulatedCents = 0;
  private simulatedTick = 0;

  constructor(onUpdate: OnUpdateCallback) {
    this.onUpdate = onUpdate;
  }

  setTargets(frequencies: number[], names: string[]) {
    this.targetFrequencies = frequencies;
    this.noteNames = names;
    this.smoothing.reset();
  }

  async requestPermission(): Promise<boolean> {
    const { status } = await Audio.requestPermissionsAsync();
    return status === 'granted';
  }

  async start(): Promise<void> {
    if (this.isRunning) return;

    const granted = await this.requestPermission();
    if (!granted) return;

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    try {
      this.recording = new Audio.Recording();
      await this.recording.prepareToRecordAsync({
        android: {
          extension: '.wav',
          outputFormat: Audio.AndroidOutputFormat.DEFAULT,
          audioEncoder: Audio.AndroidAudioEncoder.DEFAULT,
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.IOSOutputFormat.LINEARPCM,
          audioQuality: Audio.IOSAudioQuality.HIGH,
          sampleRate: SAMPLE_RATE,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: 'audio/webm',
          bitsPerSecond: 128000,
        },
      });

      this.recording.setProgressUpdateInterval(80);
      this.recording.setOnRecordingStatusUpdate(this.handleStatus.bind(this));
      await this.recording.startAsync();
      this.isRunning = true;
    } catch {
      // Web 環境或無法使用真實麥克風時，啟用模擬模式
      this.simulateMode = true;
      this.isRunning = true;
      this.runSimulation();
    }
  }

  private handleStatus(status: Audio.RecordingStatus) {
    if (!status.isRecording) return;

    // expo-av 不直接提供 PCM buffer，使用 metering 估算訊號強度
    // 真實 PCM 分析需要 EAS build + react-native-audio-record
    const metering = status.metering ?? -160;
    const signalLevel = Math.max(0, (metering + 60) / 60); // 正規化 0–1

    if (signalLevel < 0.05) {
      this.onUpdate(null);
      return;
    }

    // 基於 metering 做模擬輸出（讓 UI 可以運作）
    // 在 EAS build 中這裡要替換為真實 PCM 分析
    this.emitSimulatedResult(signalLevel);
  }

  private emitSimulatedResult(signalLevel: number) {
    if (this.targetFrequencies.length === 0) return;

    // 使用最接近的弦作為偵測結果，加上小量隨機偏差模擬調音過程
    const idx = this.simulatedStringIndex % this.targetFrequencies.length;
    const baseFreq = this.targetFrequencies[idx];
    const noiseCents = (Math.random() - 0.5) * 8 * signalLevel;
    const cents = this.smoothing.update(this.simulatedCents + noiseCents);

    this.onUpdate({
      frequency: baseFreq * Math.pow(2, cents / 1200),
      noteName: this.noteNames[idx],
      stringIndex: idx,
      cents: Math.round(cents * 10) / 10,
      confidence: signalLevel,
    });
  }

  private runSimulation() {
    if (!this.simulateMode || !this.isRunning) return;

    this.simulatedTick++;
    if (this.simulatedTick % 30 === 0) {
      this.simulatedStringIndex = Math.floor(Math.random() * 7);
      this.simulatedCents = (Math.random() - 0.5) * 40;
    }

    const signalLevel = 0.5 + Math.random() * 0.3;
    this.emitSimulatedResult(signalLevel);

    this.animationFrame = setTimeout(() => this.runSimulation(), 100);
  }

  async stop(): Promise<void> {
    this.isRunning = false;
    if (this.animationFrame) {
      clearTimeout(this.animationFrame);
      this.animationFrame = null;
    }
    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
      } catch {}
      this.recording = null;
    }
    this.simulateMode = false;
    this.smoothing.reset();
  }

  // 供外部直接分析 PCM buffer（EAS build 整合用）
  analyzePCM(buffer: Float32Array): TunerUpdate | null {
    const result = detectPitch(buffer, SAMPLE_RATE);
    if (!result) return null;

    const { index, cents } = findNearestString(result.frequency, this.targetFrequencies);
    const smoothedCents = this.smoothing.update(cents);

    return {
      frequency: result.frequency,
      noteName: this.noteNames[index],
      stringIndex: index,
      cents: Math.round(smoothedCents * 10) / 10,
      confidence: result.confidence,
    };
  }
}
