import { useCallback, useEffect, useRef } from "react";

export interface DebounceOptions {
  delay?: number;
  immediate?: boolean;
  maxWait?: number;
}

export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  options: DebounceOptions = {}
): [T, () => void, () => void] {
  const { delay = 300, immediate = false, maxWait } = options;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const callbackRef = useRef(callback);
  const lastCallTimeRef = useRef<number>(0);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (maxTimeoutRef.current) {
      clearTimeout(maxTimeoutRef.current);
      maxTimeoutRef.current = null;
    }
  }, []);

  const flush = useCallback(() => {
    cancel();
    if (lastCallTimeRef.current) {
      callbackRef.current();
    }
  }, [cancel]);

  const debouncedCallback = useCallback(
    ((...args: Parameters<T>) => {
      const now = Date.now();
      lastCallTimeRef.current = now;

      const executeCallback = () => {
        cancel();
        callbackRef.current(...args);
      };

      if (immediate && !timeoutRef.current) {
        executeCallback();
        return;
      }

      cancel();

      timeoutRef.current = setTimeout(executeCallback, delay);

      if (maxWait && !maxTimeoutRef.current) {
        maxTimeoutRef.current = setTimeout(executeCallback, maxWait);
      }
    }) as T,
    [delay, immediate, maxWait, cancel]
  );

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return [debouncedCallback, cancel, flush];
}
