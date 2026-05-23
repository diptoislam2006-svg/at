// Web Audio Synth for playing elegant cinematic sounds and alerts natively

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

/**
 * Play a high-fidelity ambient notification sound (chime sequence)
 */
export function playChimeSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const now = ctx.currentTime;
    
    // Low bell tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.15); // C6
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.6);

    // High sparkling sound
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1318.51, now + 0.08); // E6
    gain2.gain.setValueAtTime(0.08, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.8);
  } catch (e) {
    console.warn("Failed to play synthesized notification sound:", e);
  }
}

/**
 * Play an alert sound for a completed pomodoro cycle or countdown timer
 */
export function playAlertSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const now = ctx.currentTime;
    
    // Ambient chord (C Maj 7 / G)
    const freqs = [261.63, 329.63, 392.00, 493.88]; // C4, E4, G4, B4
    
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      gain.gain.setValueAtTime(0.1, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2 + idx * 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + 1.5);
    });
  } catch (e) {
    console.warn("Failed to play alert sound:", e);
  }
}

/**
 * Play a custom soft white noise or ambient binaural beat for Focus Mode
 * Returns a function to stop the noise
 */
export function playFocusBackgroundNoise(type: "rain" | "waves" | "binaural"): () => void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastValue = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      
      if (type === "rain") {
        // Brown/Pink noise filtering
        output[i] = (lastValue * 0.98 + white * 0.02) * 2.5;
        lastValue = output[i];
      } else if (type === "waves") {
        // Drifting modulated pink noise
        const cycle = Math.sin((i / bufferSize) * Math.PI * 2);
        output[i] = (lastValue * 0.95 + white * 0.05) * (1.2 + cycle * 0.5);
        lastValue = output[i];
      } else {
        // Standard pink noise with slight sub-bass hum
        output[i] = (lastValue * 0.95 + white * 0.05) * 1.5;
        lastValue = output[i];
      }
    }

    const whiteNoiseSource = ctx.createBufferSource();
    whiteNoiseSource.buffer = noiseBuffer;
    whiteNoiseSource.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);

    // If binaural, add a low sine wave oscillator for deep gamma wave study state (40Hz binaural differential)
    let leftOsc: OscillatorNode | null = null;
    let bGain: GainNode | null = null;
    if (type === "binaural" || type === "rain") {
      leftOsc = ctx.createOscillator();
      leftOsc.frequency.value = 100; // 100Hz base
      
      bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.03, ctx.currentTime);
      
      leftOsc.connect(bGain);
      bGain.connect(ctx.destination);
      leftOsc.start();
    }

    whiteNoiseSource.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoiseSource.start();

    return () => {
      try {
        whiteNoiseSource.stop();
        if (leftOsc) {
          leftOsc.stop();
        }
      } catch (err) {
        // already stopped
      }
    };
  } catch (error) {
    console.error("Focus background sound error:", error);
    return () => {};
  }
}
