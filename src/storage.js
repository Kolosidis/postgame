// The browser's storage, or a stand-in for this visit when the browser blocks it.
function pick() {
  try {
    globalThis.localStorage.getItem('test');
    return globalThis.localStorage;
  } catch {
    return Object.defineProperties({}, {
      getItem: { value(k) { return this[k] ?? null; } },
      setItem: { value(k, v) { this[k] = v; } },
      removeItem: { value(k) { delete this[k]; } },
    });
  }
}

export const storage = pick();
