import { useState } from 'react';
import { BOARDS, saveSettings, settings } from './settings.js';

export default function Settings() {
  const [s, setS] = useState(settings);
  const set = (change) => { const next = { ...s, ...change }; setS(next); saveSettings(next); };
  return (
    <>
      <button popoverTarget="settings">Settings</button>
      <div id="settings" popover="auto">
        <label>Theme
          <select value={s.theme} onChange={(e) => set({ theme: e.target.value })}>
            <option value="auto">Same as device</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>Board
          <select value={s.board} onChange={(e) => set({ board: e.target.value })}>
            {Object.entries(BOARDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={s.sound} onChange={(e) => set({ sound: e.target.checked })} /> Move sounds</label>
      </div>
    </>
  );
}
