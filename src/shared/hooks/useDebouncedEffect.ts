/* eslint-disable react-hooks/exhaustive-deps */
import { DependencyList, useEffect } from 'react';

export function useDebouncedEffect(
  effect: () => void,
  delay: number,
  deps: DependencyList,
) {
  useEffect(() => {
    const timeoutId = window.setTimeout(effect, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, deps);
}
