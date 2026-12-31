import { useRef, useState } from 'react';
import { Settings as Cog } from 'lucide-react';
import { makeBackup, restoreBackup } from '../lib/backup.js';
import { dayOf } from '../lib/periods.js';
import { playMove } from '../lib/sound.js';
import Select from './Select.jsx';
import { BOARDS, PIECES, saveSettings, useSettings } from '../lib/settings.js';

export default function Settings() {
  const s = useSettings();
  const set = (change) => saveSettings({ ...s, ...change });
  const file = useRef(null);
  const [said, setSaid] = useState('');
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }));
    a.download = `postgame-backup-${dayOf(new Date())}.json`;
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
          <Select
            label="Theme"
            options={{ auto: 'Same as device', light: 'Light', dark: 'Dark' }}
            value={s.theme}
            onChange={(theme) => set({ theme })}
          />
        </label>
        <label>
          Board
          <Select label="Board" options={BOARDS} value={s.board} onChange={(board) => set({ board })} />
        </label>
        <label>
          Pieces
          <Select label="Pieces" options={PIECES} value={s.pieces} onChange={(pieces) => set({ pieces })} />
        </label>
        <label>
          Analysis
          <Select
            label="Analysis"
            options={{ normal: 'Normal', deep: 'Deep (slower)' }}
            value={s.deep ? 'deep' : 'normal'}
            onChange={(v) => set({ deep: v === 'deep' })}
          />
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
