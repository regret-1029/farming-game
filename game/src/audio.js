// Amberfield Farm — audio.js
// SoundBank: every sound is synthesised with WebAudio. No audio files,
// no network, no external assets. The melody is a gentle pentatonic loop
// that starts on the first user gesture (browsers block audio before one).

'use strict';

// Pentatonic melody (C major pentatonic), one note per beat, loops forever.
const MELODY_NOTES = [
  523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
  523.25, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25,
];
const MELODY_BEAT_MS = 420;
const MELODY_GAIN = 0.05;

// The envelope floor a tone decays to (never exactly zero: some browsers
// click on a gain of 0).
const ENVELOPE_FLOOR = 0.001;

const SoundBank = {
  ctx: null,
  melodyTimer: null,
  melodyStep: 0,
  muted: false,

  // Create the AudioContext lazily, on the first user gesture.
  ensure() {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
    } catch (e) {
      this.ctx = null;
      return false;
    }
    return true;
  },

  // A single oscillator blip with an exponential decay envelope.
  tone(freq, durationMs, type, gain, whenMs) {
    if (this.muted || !this.ensure()) return;
    try {
      const t0 = this.ctx.currentTime + (whenMs || 0) / 1000;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain || 0.12, t0);
      amp.gain.exponentialRampToValueAtTime(ENVELOPE_FLOOR, t0 + durationMs / 1000);
      osc.connect(amp);
      amp.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + durationMs / 1000 + 0.02);
    } catch (e) {
      // Audio must never break the game.
    }
  },

  // A short burst of filtered noise (used for the watering splash).
  noise(durationMs, gain) {
    if (this.muted || !this.ensure()) return;
    try {
      const len = Math.floor(this.ctx.sampleRate * (durationMs / 1000));
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      const amp = this.ctx.createGain();
      amp.gain.value = gain || 0.1;
      src.buffer = buffer;
      src.connect(amp);
      amp.connect(this.ctx.destination);
      src.start();
    } catch (e) {
      // Audio must never break the game.
    }
  },

  // Soft pluck when a seed is planted.
  plant() {
    this.tone(392, 140, 'triangle', 0.14);
    this.tone(587.33, 180, 'triangle', 0.1, 60);
  },

  // Splash when a plot is watered.
  water() {
    this.noise(220, 0.12);
    this.tone(320, 120, 'sine', 0.06, 40);
  },

  // Bright chime when a crop is harvested.
  harvest() {
    this.tone(659.25, 160, 'sine', 0.13);
    this.tone(987.77, 220, 'sine', 0.11, 90);
  },

  // Coin clink when produce is sold.
  coin() {
    this.tone(1318.5, 90, 'square', 0.05);
    this.tone(1760, 140, 'square', 0.05, 70);
  },

  // Dull thud when the hoe tills soil.
  till() {
    this.noise(90, 0.14);
    this.tone(140, 90, 'sine', 0.12);
  },

  // Soft cluck when an egg is collected.
  cluck() {
    this.tone(420, 70, 'square', 0.05);
    this.tone(360, 80, 'square', 0.05, 80);
  },

  // Start the looping pentatonic melody.
  startMelody() {
    if (this.melodyTimer || !this.ensure()) return;
    const self = this;
    this.melodyTimer = setInterval(function () {
      if (self.muted) return;
      const note = MELODY_NOTES[self.melodyStep % MELODY_NOTES.length];
      self.tone(note, MELODY_BEAT_MS * 0.9, 'sine', MELODY_GAIN);
      self.melodyStep++;
    }, MELODY_BEAT_MS);
  },

  // Stop the melody entirely.
  stopMelody() {
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
  },

  // Toggle mute; returns the new muted state.
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
