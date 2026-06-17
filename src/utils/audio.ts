// Simple Web Audio API Synthesizer for Retro Game Sound Effects

let audioCtx: AudioContext | null = null;
let isMutedGlobal = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    // Standard AudioContext or webkitAudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  // Resume context if suspended (browser security autoplays)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function toggleGlobalMute(): boolean {
  isMutedGlobal = !isMutedGlobal;
  return isMutedGlobal;
}

export function playSineTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.1) {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    // Smooth exponential ramp down to avoid clicks
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn('Audio play failed', e);
  }
}

export function playTapSound() {
  playSineTone(600, 0.08, 'sine', 0.08);
}

export function playMoveX() {
  const ctx = getAudioContext();
  if (!ctx || isMutedGlobal) return;
  
  // Quick energetic ascending minor third
  playSineTone(440, 0.1, 'triangle', 0.1);
  setTimeout(() => {
    playSineTone(523.25, 0.15, 'triangle', 0.1);
  }, 60);
}

export function playMoveO() {
  const ctx = getAudioContext();
  if (!ctx || isMutedGlobal) return;

  // Rich double pop
  playSineTone(330, 0.1, 'sine', 0.15);
  setTimeout(() => {
    playSineTone(261.63, 0.18, 'sine', 0.12);
  }, 70);
}

export function playWinSound() {
  const ctx = getAudioContext();
  if (!ctx || isMutedGlobal) return;

  // Energetic major chord arpeggio: C4, E4, G4, C5!
  const notes = [261.63, 329.63, 392.00, 523.25];
  notes.forEach((freq, index) => {
    setTimeout(() => {
      playSineTone(freq, 0.25, 'triangle', 0.12);
    }, index * 100);
  });
}

export function playDrawSound() {
  const ctx = getAudioContext();
  if (!ctx || isMutedGlobal) return;

  // Flat drone descending sound
  playSineTone(196.00, 0.2, 'sawtooth', 0.05); // G3
  setTimeout(() => {
    playSineTone(174.61, 0.3, 'sawtooth', 0.04); // F3
  }, 120);
}

export function playUnlockSound() {
  // Sparkling reward chime
  const notes = [587.33, 659.25, 783.99, 880.00, 1046.50];
  notes.forEach((freq, index) => {
    setTimeout(() => {
      playSineTone(freq, 0.15, 'sine', 0.08);
    }, index * 60);
  });
}
