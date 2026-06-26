// YIN 音高偵測演算法 — 適合古琴低頻散音（C2 ≈ 65Hz）
// 參考：de Cheveigné & Kawahara (2002)

const DEFAULT_THRESHOLD = 0.15;
const MIN_FREQUENCY = 55;   // A1，低於一弦安全邊界
const MAX_FREQUENCY = 500;  // 足夠涵蓋七弦所有泛音

export type PitchResult = {
  frequency: number;
  confidence: number; // 0–1，越高越可靠
  clarity: number;
};

export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  threshold = DEFAULT_THRESHOLD
): PitchResult | null {
  const bufferSize = buffer.length;
  const minPeriod = Math.floor(sampleRate / MAX_FREQUENCY);
  const maxPeriod = Math.floor(sampleRate / MIN_FREQUENCY);

  // Step 1: 差異函數 d'(τ)
  const yinBuffer = new Float32Array(maxPeriod + 1);
  yinBuffer[0] = 1;

  let runningSum = 0;
  for (let tau = 1; tau <= maxPeriod; tau++) {
    let sum = 0;
    const limit = bufferSize - tau;
    for (let i = 0; i < limit; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    runningSum += sum;
    yinBuffer[tau] = runningSum > 0 ? (sum * tau) / runningSum : 0;
  }

  // Step 2: 在最小期間後尋找第一個低於閾值的谷
  let tau = minPeriod;
  while (tau <= maxPeriod) {
    if (yinBuffer[tau] < threshold) {
      // 找局部最小值
      while (tau + 1 <= maxPeriod && yinBuffer[tau + 1] < yinBuffer[tau]) {
        tau++;
      }
      break;
    }
    tau++;
  }

  if (tau > maxPeriod) return null;

  // Step 3: 拋物線插值提升精度
  const betterTau = parabolicInterpolation(yinBuffer, tau);
  const frequency = sampleRate / betterTau;
  const confidence = 1 - yinBuffer[tau];

  if (confidence < 0.5) return null;

  return { frequency, confidence, clarity: confidence };
}

function parabolicInterpolation(array: Float32Array, tau: number): number {
  if (tau <= 0 || tau >= array.length - 1) return tau;
  const s0 = array[tau - 1];
  const s1 = array[tau];
  const s2 = array[tau + 1];
  const denom = s0 - 2 * s1 + s2;
  if (denom === 0) return tau;
  return tau + (s0 - s2) / (2 * denom);
}

// 頻率轉音分偏差（相對目標頻率）
export function frequencyToCents(detected: number, target: number): number {
  return 1200 * Math.log2(detected / target);
}

// 找最接近的目標弦
export function findNearestString(
  frequency: number,
  targetFrequencies: number[]
): { index: number; cents: number } {
  let minCentsAbs = Infinity;
  let bestIndex = 0;
  let bestCents = 0;

  for (let i = 0; i < targetFrequencies.length; i++) {
    // 同時比較基頻和八度
    for (let octave = -1; octave <= 1; octave++) {
      const targetFreq = targetFrequencies[i] * Math.pow(2, octave);
      const cents = frequencyToCents(frequency, targetFreq);
      if (Math.abs(cents) < minCentsAbs) {
        minCentsAbs = Math.abs(cents);
        bestIndex = i;
        bestCents = cents;
      }
    }
  }

  return { index: bestIndex, cents: bestCents };
}

// 低通濾波器（平滑 Cents 值，防止指針抖動）
export class CentsSmoothing {
  private alpha: number;
  private value: number | null = null;

  constructor(smoothingFactor = 0.2) {
    this.alpha = smoothingFactor;
  }

  update(newValue: number): number {
    if (this.value === null) {
      this.value = newValue;
    } else {
      this.value = this.alpha * newValue + (1 - this.alpha) * this.value;
    }
    return this.value;
  }

  reset() {
    this.value = null;
  }
}
