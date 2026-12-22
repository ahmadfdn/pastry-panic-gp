// Synthesized Web Audio engine for karts, drift tiers, items and finish cues.

export function createSoundEngine() {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;
  let driftNode = null;
  let driftGain = null;

  function ensureContext() {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainPeak = 0.08, endFreq = null, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function ensureEngine() {
    const c = ensureContext();
    if (!c || engineOsc) return;
    engineOsc = c.createOscillator();
    engineGain = c.createGain();
    engineOsc.type = 'sawtooth';
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    engineGain.gain.value = 0.0001;
    engineOsc.connect(filter).connect(engineGain).connect(c.destination);
    engineOsc.start();
  }

  function ensureDrift() {
    const c = ensureContext();
    if (!c || driftNode) return;
    const buf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    driftNode = c.createBufferSource();
    driftNode.buffer = buf;
    driftNode.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 1.8;
    driftGain = c.createGain();
    driftGain.gain.value = 0.0001;
    driftNode.connect(filter).connect(driftGain).connect(c.destination);
    driftNode.start();
  }

  return {
    unlock() {
      ensureContext();
    },
    isMuted() {
      return muted;
    },
    setMuted(next) {
      muted = Boolean(next);
      if (muted && ctx) {
        if (engineGain) engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        if (driftGain) driftGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      }
      return muted;
    },
    toggleMute() {
      return this.setMuted(!muted);
    },
    updateDrive(speedRatio, drifting, active) {
      if (muted || !ctx || !active) {
        if (engineGain && ctx) engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
        if (driftGain && ctx) driftGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        return;
      }
      ensureEngine();
      ensureDrift();
      const clamped = Math.max(0, Math.min(1.5, speedRatio));
      engineOsc.frequency.setTargetAtTime(75 + clamped * 115, ctx.currentTime, 0.05);
      engineGain.gain.setTargetAtTime(0.015 + clamped * 0.025, ctx.currentTime, 0.05);
      driftGain.gain.setTargetAtTime(drifting ? 0.028 : 0.0001, ctx.currentTime, 0.04);
    },
    playCountdown(go) {
      if (go) {
        tone(784, 0.34, 'triangle', 0.11, 1046);
        tone(523, 0.28, 'sine', 0.08, 784);
      } else {
        tone(440, 0.16, 'triangle', 0.09, 420);
      }
    },
    playTier(tier) {
      const freqs = [440, 587, 740, 932];
      tone(freqs[Math.min(3, tier)], 0.14, 'triangle', 0.09, freqs[Math.min(3, tier)] * 1.15);
    },
    playBoost(strength = 1) {
      tone(220, 0.28, 'sawtooth', 0.07, 520 + strength * 140);
      tone(440, 0.22, 'triangle', 0.06, 880, 0.03);
    },
    playPickup() {
      tone(523, 0.09, 'sine', 0.08, 659);
      tone(784, 0.14, 'sine', 0.08, 1046, 0.06);
    },
    playItemUse() {
      tone(340, 0.15, 'triangle', 0.08, 680);
    },
    playSpin() {
      tone(660, 0.16, 'sawtooth', 0.07, 240);
      tone(480, 0.22, 'sine', 0.07, 170, 0.14);
    },
    playLap(finalLap) {
      tone(523, 0.12, 'triangle', 0.09);
      tone(659, 0.12, 'triangle', 0.09, null, 0.09);
      tone(finalLap ? 988 : 784, 0.26, 'triangle', 0.1, null, 0.18);
    },
    playFinish(place) {
      const notes = place === 1 ? [523, 659, 784, 1046] : [440, 523, 659];
      notes.forEach((f, i) => tone(f, 0.26, 'triangle', 0.1, null, i * 0.1));
    },
  };
}
