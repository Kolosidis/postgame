import { useEffect, useState } from 'react';

// Shares or copies the address of what is on the board.
export default function Share({ link }) {
  const [said, setSaid] = useState('');
  const [copied, setCopied] = useState(false);
  async function send() {
    const url = location.href.split('#')[0] + link;
    try {
      // Phones get their own share sheet; elsewhere the link is copied.
      if (navigator.share && matchMedia('(pointer: coarse)').matches)
        await navigator.share({ title: 'Chess game review', url });
      else {
        await navigator.clipboard.writeText(url);
        setSaid('');
        setCopied(true);
      }
    } catch (e) {
      if (e.name !== 'AbortError') setSaid(`Copy this link: ${url}`);
    }
  }
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 3000);
    return () => clearTimeout(timer);
  }, [copied]);
  // Another position is another link, which can be copied at once.
  useEffect(() => {
    setSaid('');
    setCopied(false);
  }, [link]);
  return (
    <>
      <button onClick={send} disabled={copied}>
        {copied ? 'Copied' : 'Share this position'}
      </button>
      <span className="unseen" role="status">
        {copied && 'Link copied'}
      </span>
      <span className="said" role="status">
        {said}
      </span>
    </>
  );
}
