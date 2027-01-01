import { useEffect, useState } from 'react';
import { Close } from './Flash.jsx';

// Whether the site now has other files than this page was made from.
async function isOutdated() {
  const res = await fetch('./?version', { cache: 'no-cache' });
  const files = res.ok ? ((await res.text()).match(/assets\/[\w.-]+/g) ?? []) : [];
  return files.some((file) => !document.querySelector(`[src$="${file}"], [href$="${file}"]`));
}

// An app on a phone's home screen can stay open for weeks, so each return to it looks for a new version.
// It is offered only once: the reader may be in the middle of something.
export default function Update() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const look = async () => {
      if (document.visibilityState !== 'visible' || !(await isOutdated().catch(() => false))) return;
      document.removeEventListener('visibilitychange', look);
      setShown(true);
    };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  if (!shown) return null;
  return (
    <div className="flash news" role="alert">
      <span>A new version is ready.</span>
      <button type="button" className="primary" onClick={() => location.reload()}>
        Update
      </button>
      <Close onClick={() => setShown(false)} />
    </div>
  );
}
