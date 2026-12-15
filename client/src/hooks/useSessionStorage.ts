import { useEffect, useState } from 'react';

// sessionStorage lives while the browser tab is open, then it is cleared.
export const useSessionStorage = <T>(key: string, initialValue: T) => {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(key);

      return saved === null ? initialValue : (JSON.parse(saved) as T);
    } catch {
      return initialValue;
    }
  });

  // Save the value after every change
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked → the form still works, just without saving
    }
  }, [key, value]);

  return [value, setValue] as const;
};
