import { useEffect, useEffectEvent, useState } from 'react';
import { Share2 } from 'lucide-react';
import { download } from '../lib/download.js';
import { capital } from '../lib/words.js';
import { likeOf, needsCredit } from './legends.js';
import { legendOf, namesOf, photoOf } from './portraits.js';

const [WIDTH, HEIGHT] = [1080, 1920]; // the shape of a story on a phone
const EDGE = 90;
const WIDE = WIDTH - 2 * EDGE;
const GAP = 18;
const YELLOW = '#ffd15c';

// The recap as one picture, drawn here so nothing leaves the device until the player shares it.
async function draw(recap, facts) {
  const { user, year, total, won, drawn, lost, openings, rival, type } = recap;
  const like = likeOf(recap);
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  const c = canvas.getContext('2d');
  // Shrinks a text that is too wide, such as a long name.
  const write = (text, x, y, size, { weight = 800, colour = '#f6f4e6', room = WIDE } = {}) => {
    const font = (px) => `${weight} ${px}px 'Figtree Variable', sans-serif`;
    c.font = font(size);
    c.font = font(Math.min(size, (size * room) / c.measureText(text).width));
    c.fillStyle = colour;
    c.fillText(text, x, y);
  };
  const shape = (x, y, width, height, round) => {
    c.beginPath();
    c.roundRect(x, y, width, height, round);
  };
  // A row of boxes, each with something big and a small line under it.
  const boxes = (row, y, big) => {
    const width = (WIDE + GAP) / row.length - GAP;
    row.forEach(([name, what], i) => {
      const left = EDGE + i * (width + GAP);
      c.fillStyle = '#ffffff1f';
      shape(left, y, width, 124, 36);
      c.fill();
      write(String(name), left + 28, y + 66, big, { weight: 900, room: width - 56 });
      write(what, left + 28, y + 103, 30, { weight: 600, room: width - 56 });
    });
  };
  const portrait = async (id, x, y, width, height) => {
    const photo = new Image();
    photo.src = photoOf(id);
    await photo.decode();
    const part = Math.min(400, (338 * width) / height); // of the photo's 400 x 400
    c.save();
    shape(x, y, width, height, 50);
    c.clip();
    c.drawImage(photo, (400 - part) / 2, 15, part, (part * height) / width, x, y, width, height);
    c.restore();
  };

  await document.fonts.load("800 1em 'Figtree Variable'"); // a canvas does not wait for it
  c.fillStyle = '#14523d';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  write(user, EDGE, 150, 56, { weight: 600 });
  write(`My ${year} in chess`, EDGE, 262, 120, { weight: 900 });
  let y = 320;
  if (like.length === 1) {
    await portrait(like[0].id, EDGE, y, 400, 400);
    const [left, room] = [EDGE + 440, WIDE - 440];
    const words = namesOf(like).split(' ');
    write('I played like', left, y + 90, 44, { weight: 600, room });
    write(words.slice(0, -1).join(' '), left, y + 170, 76, { weight: 900, colour: YELLOW, room });
    write(words.at(-1), left, y + 252, 84, { weight: 900, colour: YELLOW, room });
    if (type) write(type.name, left, y + 340, 44, { weight: 700, room });
    y += 440;
  } else if (like.length) {
    const width = (WIDE + GAP) / like.length - GAP;
    for (const [i, { id }] of like.entries()) await portrait(id, EDGE + i * (width + GAP), y, width, 290);
    write('I played like a mix of', EDGE, y + 350, 40, { weight: 600 });
    write(namesOf(like), EDGE, y + 420, 70, { weight: 900, colour: YELLOW });
    y += 460;
  }

  // Wins, draws and losses as one bar.
  const results = [
    [won, 'won', '#7ccf9b'],
    [drawn, 'drawn', '#f1eedc'],
    [lost, 'lost', '#f0938a'],
  ].filter(([n]) => n);
  c.save();
  shape(EDGE, y, WIDE, 44, 22);
  c.clip();
  let left = EDGE;
  for (const [n, , colour] of results) {
    const width = (n / total) * WIDE;
    c.fillStyle = colour;
    c.fillRect(left, y, width + 1, 44);
    left += width;
  }
  c.restore();
  write(results.map(([n, what]) => `${Math.round((n / total) * 100)}% ${what}`).join('  ·  '), EDGE, y + 94, 36, {
    weight: 700,
  });
  y += 124;

  const rows = [0, 3, 6].map((from) => [facts.slice(from, from + 3), 54]).filter(([row]) => row.length);
  if (openings.length) rows.push([openings.map((o) => [o.name, `as ${capital(o.side)}`]), 42]);
  const more = [
    rival && [rival.name, `${rival.games} games together`],
    recap.comebacks && [recap.comebacks.games, recap.comebacks.games === 1 ? 'big comeback' : 'big comebacks'],
  ].filter(Boolean);
  if (more.length) rows.push([more, 42]);
  if (type && like.length !== 1) rows.push([[[type.name, 'my chess type']], 42]);
  for (const [row, big] of rows) {
    boxes(row, y, big);
    y += 124 + GAP;
  }

  // A line for each photo: on one line, three would be too small to read.
  const credited = like.map(({ id }) => legendOf(id)).filter(needsCredit);
  for (const [i, { photo }] of credited.toReversed().entries())
    write(`Photo: ${photo.by}, ${photo.licence}`, EDGE, HEIGHT - 50 - i * 32, 24, { weight: 500, room: 640 });
  write('Postgame', WIDTH - EDGE - 190, HEIGHT - 50, 40, { colour: YELLOW });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Apps that open with a message from an address. A website cannot hand them a picture, so that one is pasted.
const APPS = {
  WhatsApp: (text, url) => `https://wa.me/?text=${text}%20${url}`,
  Telegram: (text, url) => `https://t.me/share/url?url=${url}&text=${text}`,
  X: (text, url) => `https://x.com/intent/post?text=${text}&url=${url}`,
  Facebook: (text, url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
};

function messageOf(recap, facts) {
  const like = likeOf(recap);
  const numbers = facts
    .slice(0, 4)
    .map((fact) => fact.join(' '))
    .join(', ');
  return `My ${recap.year} in chess: ${numbers}.${like.length ? ` I played like ${namesOf(like)}.` : ''}`;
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
