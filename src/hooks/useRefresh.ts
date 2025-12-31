import { useCallback, useEffect, useRef } from 'react';

/**
 * Hook to add refresh functionality with automatic polling
 */
export const useRefresh = (
  refreshFn: () => Promise<void> | void,
  options?: {
    interval?: number; // Auto-refresh interval in ms (0 = disabled)
    enabled?: boolean;
  }
) => {
  const { interval = 0, enabled = true } = options || {};
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const refresh = useCallback(async () => {
    try {
      await refreshFn();
    } catch (error) {
      console.error('Refresh error:', error);
    }
  }, [refreshFn]);

  useEffect(() => {
    if (enabled && interval > 0) {
      intervalRef.current = setInterval(refresh, interval);
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [enabled, interval, refresh]);

  return { refresh, isRefreshing: false };
};















