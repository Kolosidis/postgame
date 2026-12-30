import { useRef, useState } from 'react';
import { Settings as Cog } from 'lucide-react';
import { makeBackup, restoreBackup } from './backup.js';
import { playMove } from './sound.js';
import { BOARDS, PIECES, saveSettings, useSettings } from './settings.js';

export default function Settings() {
  const s = useSettings();
  const set = (change) => saveSettings({ ...s, ...change });
  const file = useRef(null);
  const [said, setSaid] = useState('');
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }));
    a.download = `postgame-backup-${new Date().toLocaleDateString('sv')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    setSaid('Backup saved to your downloads.');
  }
  async function restore(e) {
    const [chosen] = e.target.files;
    e.target.value = ''; // so the same file can be picked again
    if (!chosen) return;
    try {
      await restoreBackup(await chosen.text());
      location.reload();
    } catch (err) {
      setSaid(err.message);
    }
  }
  return (
    <>
      <button popoverTarget="settings" aria-label="Settings">
        <Cog size="1.2em" />
        <span className="wide">Settings</span>
      </button>
      <div id="settings" popover="auto">
        <a className="button" href="#/guide" onClick={(e) => e.currentTarget.parentElement.hidePopover()}>
          Guide: how everything works
        </a>
        <label>
          Theme
          <select value={s.theme} onChange={(e) => set({ theme: e.target.value })}>
            <option value="auto">Same as device</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>
          Board
          <select value={s.board} onChange={(e) => set({ board: e.target.value })}>
            {Object.entries(BOARDS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Pieces
          <select value={s.pieces} onChange={(e) => set({ pieces: e.target.value })}>
            {Object.entries(PIECES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Analysis
          <select value={s.deep ? 'deep' : 'normal'} onChange={(e) => set({ deep: e.target.value === 'deep' })}>
            <option value="normal">Normal</option>
            <option value="deep">Deep (slower)</option>
          </select>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={s.sound}
            onChange={(e) => {
              set({ sound: e.target.checked });
              playMove('Nf3+');
            }}
          />{' '}
          Move sounds
        </label>
        <label className="check">
          <input type="checkbox" checked={s.simple} onChange={(e) => set({ simple: e.target.checked })} /> Beginner mode
        </label>
        <div className="backup">
          <strong>Practice and progress</strong>
          <p>Save them to a file, to keep them safe or move them to another device.</p>
          <div className="actions">
            <button onClick={download}>Save a backup</button>
            <button onClick={() => file.current.click()}>Restore a backup</button>
            <input
              ref={file}
              type="file"
              accept=".json,application/json"
              hidden
              aria-label="Backup file"
              onChange={restore}
            />
          </div>
          <p role="status">{said}</p>
        </div>
      </div>
    </>
  );
}
