// Small fen sounds from oscillators: a gather chime, a hit, a hearth crackle, night wind.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let wind = null;

  function context() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slide) {
    const audio = context();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    if (slide) osc.frequency.linearRampToValueAtTime(slide, audio.currentTime + dur);
    amp.gain.value = gain;
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur + 0.02);
  }

  return {
    unlock() {
      context();
    },
    setMuted(next) {
      muted = next;
      if (muted && wind) {
        wind.stop();
        wind = null;
      }
    },
    playGather() {
      tone(620, 0.12, 'triangle', 0.06, 880);
    },
    playHit() {
      tone(140, 0.1, 'square', 0.04, 70);
    },
    playFeed() {
      tone(220, 0.18, 'sine', 0.05, 340);
    },
    playHurt() {
      tone(90, 0.16, 'sawtooth', 0.04, 50);
    },
    setPhase(phase) {
      const audio = context();
      if (!audio) return;
      if (!wind) {
        const osc = audio.createOscillator();
        const amp = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = 46;
        amp.gain.value = 0.012;
        osc.connect(amp);
        amp.connect(audio.destination);
        osc.start();
        wind = osc;
        wind.amp = amp;
      }
      wind.frequency.value = phase === 'night' ? 38 : 52;
      wind.amp.gain.value = phase === 'night' ? 0.02 : 0.01;
    },
  };
}
