import { useSettings } from './settings.js';
import { capital, moveInWords } from './words.js';

// How to write a move in a sentence: "Nf3", or "knight to f3" in beginner mode (`simple`). `Say` is for its start.
export function useSay() {
  const { simple } = useSettings();
  const say = (san) => (simple ? moveInWords(san) : san);
  return { simple, say, Say: (san) => (simple ? capital(say(san)) : san) };
}
