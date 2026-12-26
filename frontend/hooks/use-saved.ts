import { useEffect, useState } from 'react';

/**
 * Like useState, but the value is still there after the page was closed. It stays in this browser.
 * `ready` turns true when the saved value has been read.
 */
export function useSaved<T>(key: string, initial: T) {
  const [state, setState] = useState({ value: initial, ready: false });

  useEffect(() => {
    let value = initial;
    try {
      const saved = localStorage.getItem(key);
      if (saved) value = JSON.parse(saved);
    } catch {
      // Private windows may not allow it, and damaged data is not worth keeping
    }
    // The page is first drawn on the server, which cannot know the saved value
    setState({ value, ready: true });
    // eslint-disable-next-line
  }, [key]);

  useEffect(() => {
    if (!state.ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(state.value));
    } catch {
      // Without space or permission, the app still works until the page is closed
    }
  }, [key, state]);

  const setValue = (change: (old: T) => T) =>
    setState((old) => ({ ...old, value: change(old.value) }));

  return [state.value, setValue, state.ready] as const;
}
