import { playMove } from './sound.js';
import { BOARDS, saveSettings, useSettings } from './settings.js';

export default function Settings() {
  const s = useSettings();
  const set = (change) => saveSettings({ ...s, ...change });
  return (
    <>
      <button popoverTarget="settings" aria-label="Settings"><span className="wide">Settings</span><span className="narrow" aria-hidden="true">⚙</span></button>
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
        <label>Analysis
          <select value={s.deep ? 'deep' : 'normal'} onChange={(e) => set({ deep: e.target.value === 'deep' })}>
            <option value="normal">Normal</option>
            <option value="deep">Deep (slower)</option>
          </select>
        </label>
        <label className="check"><input type="checkbox" checked={s.sound} onChange={(e) => { set({ sound: e.target.checked }); playMove('Nf3+'); }} /> Move sounds</label>
        <label className="check"><input type="checkbox" checked={s.simple} onChange={(e) => set({ simple: e.target.checked })} /> Beginner mode</label>
      </div>
    </>
  );
}
