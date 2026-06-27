import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function generateClickWav(frequency: number, durationMs: number, volume = 0.8): string {
  const sampleRate = 44100;
  const numSamples = Math.floor((sampleRate * durationMs) / 1000);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);   // PCM
  view.setUint16(22, 1, true);   // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const decay = Math.exp(-t * 30);
    const sample = Math.sin(2 * Math.PI * frequency * t) * decay * volume;
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

let strongSound: Audio.Sound | null = null;
let weakSound: Audio.Sound | null = null;
let initialized = false;

export async function initMetronomeSounds() {
  if (initialized) return;

  await Audio.setAudioModeAsync({
    playsInSilentModeIOS: true,
    allowsRecordingIOS: false,
  });

  const strongBase64 = generateClickWav(900, 80, 1.0);
  const weakBase64 = generateClickWav(550, 60, 0.65);

  const strongPath = FileSystem.cacheDirectory + 'metro_strong.wav';
  const weakPath = FileSystem.cacheDirectory + 'metro_weak.wav';

  await FileSystem.writeAsStringAsync(strongPath, strongBase64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  await FileSystem.writeAsStringAsync(weakPath, weakBase64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  strongSound = new Audio.Sound();
  weakSound = new Audio.Sound();

  await strongSound.loadAsync({ uri: strongPath });
  await weakSound.loadAsync({ uri: weakPath });

  initialized = true;
}

export async function playStrong() {
  try {
    await strongSound?.setPositionAsync(0);
    await strongSound?.playAsync();
  } catch {}
}

export async function playWeak() {
  try {
    await weakSound?.setPositionAsync(0);
    await weakSound?.playAsync();
  } catch {}
}

export async function disposeMetronomeSounds() {
  await strongSound?.unloadAsync();
  await weakSound?.unloadAsync();
  strongSound = null;
  weakSound = null;
  initialized = false;
}
