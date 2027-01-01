import { useEffect, useEffectEvent, useState } from 'react';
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
    const [left, top] = [EDGE + (i % 3) * 306, y + Math.floor(i / 3) * 144];
    box(left, top, 288, 128);
    write(String(n), left + 28, top + 68, 58, { weight: 900, room: 232 });
    write(what, left + 28, top + 106, 32, { weight: 600, room: 232 });
  });
  write('Postgame', WIDTH - EDGE - 190, HEIGHT - 50, 40, { colour: '#ffd15c' });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Apps that open with a message from an address. A website cannot hand them a picture, so that one is pasted.
const APPS = {
  WhatsApp: (text, url) => `https://wa.me/?text=${text}%20${url}`,
  Telegram: (text, url) => `https://t.me/share/url?url=${url}&text=${text}`,
  X: (text, url) => `https://x.com/intent/post?text=${text}&url=${url}`,
  Facebook: (text, url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
};

function messageOf({ year, legend }, facts) {
  const numbers = facts
    .slice(0, 4)
    .map((fact) => fact.join(' '))
    .join(', ');
  return `My ${year} in chess: ${numbers}.${legend ? ` I played like ${legendOf(legend[0].id).name}.` : ''}`;
}

const focus = (el) => el?.focus(); // the button that had it is gone

// Opens the share menu of the device. Without one, the picture is copied and saved, and the apps are offered here.
export default function SharePicture({ recap, facts }) {
  const [file, setFile] = useState(); // null if it could not be drawn
  const [said, setSaid] = useState(''); // shown with the apps
  // Drawn beforehand, because browsers only open the share menu right after the press.
  const prepare = useEffectEvent(() => draw(recap, facts));
  useEffect(() => {
    let gone = false;
    prepare().then(
      (blob) => !gone && setFile(new File([blob], `my-${recap.year}-in-chess.png`, { type: 'image/png' })),
      () => !gone && setFile(null), // the message can still be shared
    );
    return () => {
      gone = true;
    };
  }, [recap]);

  const message = messageOf(recap, facts);
  const url = location.origin + location.pathname;
  async function share() {
    const menu = file ? { files: [file] } : { text: message, url };
    if (navigator.canShare?.(menu)) {
      try {
        return await navigator.share(menu);
      } catch (err) {
        if (err.name === 'AbortError') return; // closed again
      }
    }
    if (!file) return setSaid('Choose an app:');
    download(file, file.name);
    try {
      await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
      setSaid('Picture copied and saved. Open an app and paste it:');
    } catch {
      setSaid('Picture saved. Open an app and add it:');
    }
  }
  if (!said)
    return (
      <button className="go" onClick={share} disabled={file === undefined}>
        <Share2 /> Share as a picture
      </button>
    );
  return (
    <div className="apps" ref={focus} tabIndex={-1}>
      <p role="status">{said}</p>
      {Object.entries(APPS).map(([name, open]) => (
        <a
          key={name}
          className="go"
          href={open(encodeURIComponent(message), encodeURIComponent(url))}
          target="_blank"
          rel="noreferrer"
        >
          {name}
        </a>
      ))}
    </div>
  );
}
