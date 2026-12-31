import capture from '../assets/sounds/capture.wav';
import check from '../assets/sounds/check.wav';
import checkmate from '../assets/sounds/checkmate.wav';
import move from '../assets/sounds/move.wav';
import { settings } from './settings.js';

let audio;
const loaded = {}; // address → its sound, or the wait for it

const load = (url) =>
  (loaded[url] ??= fetch(url)
    .then((res) => res.arrayBuffer())
    .then((data) => audio.decodeAudioData(data))
    .catch(() => {
      delete loaded[url]; // the next move tries again
    }));

function soundOf(san) {
  if (san.includes('#')) return checkmate;
  if (san.includes('+')) return check;
  return san.includes('x') ? capture : move;
}

// One wooden knock per move.
export async function playMove(san) {
  if (!settings().sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  [move, capture, check, checkmate].forEach(load); // so that later ones play without a wait
  const buffer = await load(soundOf(san));
  if (!buffer) return;
  const knock = new AudioBufferSourceNode(audio, { buffer });
  knock.connect(audio.destination);
  // Slightly ahead: Firefox starts late, and would skip the loud first moment of a short sound.
  knock.start(audio.currentTime + 0.03);
}
