import { useEffect } from 'react';
import html from '../../GUIDE.md'; // made into HTML by vite.config.js
import { useTitle } from '../lib/title.js';

// `at` is { id }: the section to show, or '' for the top. A new object scrolls there again.
export default function Guide({ at }) {
  useTitle('Guide');
  useEffect(() => {
    document.getElementById(`g-${at.id}`)?.scrollIntoView();
  }, [at]);
  return <main className="home guide" dangerouslySetInnerHTML={{ __html: html }} />;
}
