// Synthesized Web Audio engine for karts, drift tiers, items and finish cues.

export function createSoundEngine() {
  let ctx = null, muted = false, engineOsc = null, engineGain = null, driftNode = null, driftGain = null;

  function ensureContext() {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      try { ctx = new Ctor(); } catch { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = 'triangle', peak = 0.08, endFreq = null, delay = 0) {
    const c = ensureContext(); if (!c) return;
    const t0 = c.currentTime + delay, osc = c.createOscillator(), g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination); osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function ensureLoops() {
    const c = ensureContext(); if (!c) return;
    if (!engineOsc) {
      engineOsc = c.createOscillator(); engineGain = c.createGain(); engineOsc.type = 'sawtooth';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      engineGain.gain.value = 0.0001; engineOsc.connect(lp).connect(engineGain).connect(c.destination); engineOsc.start();
    }
    if (!driftNode) {
      const buf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      driftNode = c.createBufferSource(); driftNode.buffer = buf; driftNode.loop = true;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.8;
      driftGain = c.createGain(); driftGain.gain.value = 0.0001;
      driftNode.connect(bp).connect(driftGain).connect(c.destination); driftNode.start();
    }
  }

  return {
    unlock: () => ensureContext(),
    isMuted: () => muted,
    setMuted(next) {
      muted = Boolean(next);
      if (muted && ctx) {
        if (engineGain) engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        if (driftGain) driftGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      }
      return muted;
    },
    toggleMute() { return this.setMuted(!muted); },
    updateDrive(speedRatio, drifting, active) {
      if (muted || !ctx || !active) {
        if (engineGain && ctx) engineGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
        if (driftGain && ctx) driftGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
        return;
      }
      ensureLoops();
      const s = Math.max(0, Math.min(1.5, speedRatio));
      engineOsc.frequency.setTargetAtTime(75 + s * 115, ctx.currentTime, 0.05);
      engineGain.gain.setTargetAtTime(0.015 + s * 0.025, ctx.currentTime, 0.05);
      driftGain.gain.setTargetAtTime(drifting ? 0.028 : 0.0001, ctx.currentTime, 0.04);
    },
    playCountdown(go) { if (go) { tone(784, 0.34, 'triangle', 0.11, 1046); tone(523, 0.28, 'sine', 0.08, 784); } else tone(440, 0.16, 'triangle', 0.09, 420); },
    playTier(t) { const f = [440, 587, 740, 932][Math.min(3, t)]; tone(f, 0.14, 'triangle', 0.09, f * 1.15); },
    playBoost(s = 1) { tone(220, 0.28, 'sawtooth', 0.07, 520 + s * 140); tone(440, 0.22, 'triangle', 0.06, 880, 0.03); },
    playPickup() { tone(523, 0.09, 'sine', 0.08, 659); tone(784, 0.14, 'sine', 0.08, 1046, 0.06); },
    playItemUse() { tone(340, 0.15, 'triangle', 0.08, 680); },
    playSpin() { tone(660, 0.16, 'sawtooth', 0.07, 240); tone(480, 0.22, 'sine', 0.07, 170, 0.14); },
    playLap(fin) { tone(523, 0.12); tone(659, 0.12, 'triangle', 0.09, null, 0.09); tone(fin ? 988 : 784, 0.26, 'triangle', 0.1, null, 0.18); },
    playFinish(place) { (place === 1 ? [523, 659, 784, 1046] : [440, 523, 659]).forEach((f, i) => tone(f, 0.26, 'triangle', 0.1, null, i * 0.1)); },
  };
}
