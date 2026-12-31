import { useEffect } from 'react';

const HOME = document.title;
// Names the browser tab after the open page; the first page keeps the title from index.html.
export const useTitle = (title) =>
  useEffect(() => {
    document.title = `${title} - Postgame`;
    return () => {
      document.title = HOME;
    };
  }, [title]);
