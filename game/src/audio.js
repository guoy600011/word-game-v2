// Small synthesized sounds, made in code with WebAudio: a soft click for a
// key, a two-note lift when a word chains, a low buzz for a strike and a
// short falling figure when the run ends. No audio files, and a mute the
// title screen, the play screen and localStorage all agree on.

const MUTE_KEY = 'shift.muted.v1';

export function createAudio() {
  let context = null;
  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    muted = false;
  }

  function ensure() {
    if (context === null) {
      const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, at, dur, type, gainPeak) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + at;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      } catch {
        // Private windows: the mute then lasts for this visit only.
      }
      return muted;
    },
    /** Wake the context from a user gesture, so later tones may play. */
    unlock() {
      ensure();
    },
    click() {
      tone(660, 0, 0.05, 'triangle', 0.05);
    },
    accept() {
      tone(523.25, 0, 0.1, 'sine', 0.12);
      tone(783.99, 0.07, 0.14, 'sine', 0.12);
    },
    milestone() {
      tone(523.25, 0, 0.09, 'sine', 0.12);
      tone(659.25, 0.06, 0.09, 'sine', 0.12);
      tone(783.99, 0.12, 0.16, 'sine', 0.12);
    },
    reject() {
      tone(140, 0, 0.16, 'sawtooth', 0.06);
    },
    over() {
      tone(392, 0, 0.14, 'sine', 0.1);
      tone(329.63, 0.12, 0.14, 'sine', 0.1);
      tone(261.63, 0.24, 0.22, 'sine', 0.1);
    },
  };
}
