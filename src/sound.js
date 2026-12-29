import { settings } from './settings.js';

let audio;

// A short wooden knock, made on the spot so there are no sound files to download.
function knock(freq, at, volume) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq / 2.5, at + 0.06);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + 0.1);
}

export function playMove(san) {
  if (!settings().sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const t = audio.currentTime;
  knock(san.includes('x') ? 240 : 360, t, 0.35);
  if (san.includes('x')) knock(180, t + 0.045, 0.3);
  if (/[+#]/.test(san)) knock(720, t + 0.09, 0.2);
}
