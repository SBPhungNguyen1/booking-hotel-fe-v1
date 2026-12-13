"use client";

import { useEffect, useState } from "react";

/**
 * Returns a value that only updates after `delay` milliseconds have passed
 * without another change. Used to keep search filters from querying on every
 * keystroke while still applying the filter automatically.
 */
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return debouncedValue;
}
