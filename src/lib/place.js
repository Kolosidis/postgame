import { useLayoutEffect } from 'react';

const places = {}; // how far down each page was

// Coming back from a lesson finds its page (`name` in the address) where it was. Goes on the page's <main>.
export function usePlace(name) {
  useLayoutEffect(() => {
    if (places[name]) window.scrollTo(0, places[name]);
    places[name] = 0;
  }, [name]);
  return {
    onClick: (e) => {
      if (e.target.closest(`a[href^="#/${name}/"]`)) places[name] = window.scrollY;
    },
  };
}
