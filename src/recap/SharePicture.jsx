import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { download } from '../lib/download.js';
import { legendOf, photoOf } from './portraits.js';

const [WIDTH, HEIGHT] = [1080, 1920]; // the shape of a story on a phone
const EDGE = 90;

// The recap as one picture, drawn here so nothing leaves the device until the player shares it.
async function draw({ user, year, legend }, facts) {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const c = canvas.getContext('2d');
  // Shrinks a text that is too wide, such as a long name.
  const write = (text, x, y, size, { weight = 800, colour = '#f6f4e6', room = WIDTH - 2 * EDGE } = {}) => {
    const font = (px) => `${weight} ${px}px 'Figtree Variable', sans-serif`;
    c.font = font(size);
    c.font = font(Math.min(size, (size * room) / c.measureText(text).width));
    c.fillStyle = colour;
    c.fillText(text, x, y);
  };
  const box = (x, y, w, h) => {
    c.fillStyle = '#ffffff1f';
    c.beginPath();
    c.roundRect(x, y, w, h, 40);
    c.fill();
  };
  c.fillStyle = '#14523d';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  write(user, EDGE, 190, 64, { weight: 600 });
  write(`My ${year} in chess`, EDGE, 310, 120, { weight: 900 });
  let y = 400;
  if (legend) {
    const photo = new Image();
    photo.src = photoOf(legend[0].id);
    await photo.decode();
    c.save();
    c.beginPath();
    c.roundRect(EDGE, y, 900, 760, 60);
    c.clip();
    c.drawImage(photo, 0, 15, 400, 338, EDGE, y, 900, 760);
    c.restore();
    write('I played like', EDGE, y + 850, 48, { weight: 600 });
    write(legendOf(legend[0].id).name, EDGE, y + 950, 100, { weight: 900, colour: '#ffd15c' });
    const { by, licence } = legendOf(legend[0].id).photo;
    write(`Photo: ${[by, licence].filter(Boolean).join(', ')}`, EDGE, HEIGHT - 50, 24, { weight: 500 });
    y += 1000;
  }
  facts.forEach(([n, what], i) => {
    const [left, top] = [EDGE + (i % 2) * 460, y + Math.floor(i / 2) * 190];
    box(left, top, 440, 170);
    write(String(n), left + 36, top + 88, 76, { weight: 900, room: 370 });
    write(what, left + 36, top + 138, 38, { weight: 600, room: 370 });
  });
  write('Postgame', WIDTH - EDGE - 190, HEIGHT - 50, 40, { colour: '#ffd15c' });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Phones get their own share sheet; elsewhere the picture is downloaded.
export default function SharePicture({ recap, facts }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function share() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const file = new File([await draw(recap, facts)], `my-${recap.year}-in-chess.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ files: [file] });
      else download(file, file.name);
    } catch (err) {
      setFailed(err.name !== 'AbortError'); // that is a closed share sheet
    }
    setBusy(false);
  }
  return (
    <button className="go" onClick={share} aria-disabled={busy}>
      <Share2 /> {failed ? 'That failed. Try again' : 'Share as a picture'}
    </button>
  );
}
