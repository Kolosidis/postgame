import { useEffect, useState } from 'react';
import { backupDue, downloadBackup, putOffBackup } from '../lib/backup.js';

// Reminds of a backup now and then, where the browser may clear what is saved.
export default function KeepSafe() {
  const [step, setStep] = useState('');
  useEffect(() => {
    if (!backupDue()) return;
    const protectedHere = navigator.storage?.persisted?.() ?? Promise.resolve(false);
    protectedHere.catch(() => false).then((safe) => !safe && setStep('ask'));
  }, []);
  if (!step) return null;
  if (step === 'saved')
    return (
      <p className="said" role="status">
        Backup saved to your downloads.
      </p>
    );
  return (
    <div className="card">
      <p>
        <strong>Keep your progress safe.</strong> It is only in this browser, which may clear it when you don’t visit
        for a while. A backup file brings it back.
      </p>
      <div className="actions">
        <button
          onClick={() => {
            downloadBackup();
            setStep('saved');
          }}
        >
          Save a backup
        </button>
        <button
          onClick={() => {
            putOffBackup();
            setStep('');
          }}
        >
          Not now
        </button>
      </div>
    </div>
  );
}
