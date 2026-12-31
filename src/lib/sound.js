import { settings } from './settings.js';

let audio;

// One note, made on the spot so there are no sound files to download. `to` is the pitch it slides to.
function note(type, freq, to, at, length, volume) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.7);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length);
}
const knock = (freq, at, volume) => note('triangle', freq, freq / 2, at, 0.16, volume);
const bell = (freq, at, length) => note('sine', freq, freq, at, length, 0.4);

// Move: one wooden knock. Capture: a sharp snap and a heavy thud. Check: the move, then two quick
// rising bells. Checkmate: the move, then three falling bells that ring out.
export function playMove(san) {
  if (!settings().sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  // Slightly ahead: Firefox starts late, and would skip the loud first moment of a short sound.
  const t = audio.currentTime + 0.05;
  if (san.includes('x')) {
    note('square', 1100, 200, t, 0.05, 0.25);
    knock(190, t + 0.04, 0.9);
  } else knock(400, t, 0.8);
  if (san.includes('#')) [784, 622, 392].forEach((f, i) => bell(f, t + 0.14 + i * 0.18, i === 2 ? 1 : 0.4));
  else if (san.includes('+')) [880, 1175].forEach((f, i) => bell(f, t + 0.12 + i * 0.12, 0.35));
}
