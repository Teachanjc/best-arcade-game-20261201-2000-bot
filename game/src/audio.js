export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicId = 0;
  let musicStep = 0;
  const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
  const BASS = [130.81, 98.0, 110.0, 146.83];

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (err) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, delay, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, gain) {
    const c = ensure();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();
  }

  function musicTick() {
    const c = ensure();
    if (!c || muted) return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
    tone(note, 0.22, 'triangle', 0.05, 0);
    if (musicStep % 2 === 0) tone(bass, 0.4, 'sine', 0.06, 0);
    musicStep++;
  }

  return {
    unlock() {
      ensure();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    startMusic() {
      if (musicId) return;
      musicId = window.setInterval(musicTick, 250);
    },
    stopMusic() {
      if (musicId) window.clearInterval(musicId);
      musicId = 0;
    },
    playCatch(combo) {
      const base = 620 + combo * 70;
      tone(base, 0.12, 'sine', 0.16, 0);
      tone(base * 1.5, 0.16, 'sine', 0.12, 0.05);
    },
    playComboUp(combo) {
      tone(520 + combo * 90, 0.1, 'square', 0.07, 0);
      tone(780 + combo * 90, 0.1, 'square', 0.07, 0.07);
      tone(1040 + combo * 90, 0.18, 'square', 0.07, 0.14);
    },
    playDash() {
      tone(300, 0.18, 'sawtooth', 0.08, 0, 900);
    },
    playSmash() {
      noiseBurst(0.22, 0.22);
      tone(180, 0.2, 'square', 0.1, 0, 60);
    },
    playHurt() {
      noiseBurst(0.3, 0.25);
      tone(220, 0.35, 'sawtooth', 0.12, 0, 70);
    },
    playWaveClear() {
      tone(523.25, 0.14, 'triangle', 0.14, 0);
      tone(659.25, 0.14, 'triangle', 0.14, 0.12);
      tone(783.99, 0.14, 'triangle', 0.14, 0.24);
      tone(1046.5, 0.3, 'triangle', 0.16, 0.36);
    },
    playGameOver() {
      tone(392, 0.3, 'triangle', 0.14, 0);
      tone(329.63, 0.3, 'triangle', 0.14, 0.28);
      tone(261.63, 0.6, 'triangle', 0.14, 0.56);
    }
  };
}
