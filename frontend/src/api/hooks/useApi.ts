import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../apiError";

interface UseApiState<T> {
  data: T | null;
  error: ApiError | null;
  isLoading: boolean;
  isRefetching: boolean;
}

interface UseApiOptions<T> {
  /** Fetch immediately on mount. Defaults to true. */
  enabled?: boolean;
  /**
   * Data to fall back to if the fetcher throws (backend unreachable, times out,
   * or returns an error status). When set, failures never surface as an error
   * state — the view keeps rendering with this simulated data instead.
   */
  fallbackData?: T | (() => T);
}

interface UseApiResult<T> extends UseApiState<T> {
  refetch: () => Promise<void>;
  /** True when `data` came from `fallbackData` because the live request failed. */
  isFallback: boolean;
}

/**
 * Wraps an async fetcher with loading / error / cancellation-safe state,
 * without pulling in a full query-caching library. Suitable for
 * page-level data needs; feature modules with heavier caching
 * requirements can layer their own store on top of `apiClient`.
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  options: UseApiOptions<T> = {}
): UseApiResult<T> {
  const { enabled = true, fallbackData } = options;
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    error: null,
    isLoading: enabled,
    isRefetching: false,
  });
  const [isFallback, setIsFallback] = useState(false);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const fallbackRef = useRef(fallbackData);
  fallbackRef.current = fallbackData;
  const mountedRef = useRef(true);

  const run = useCallback(async (isRefetch: boolean) => {
    setState((prev) => ({
      ...prev,
      isLoading: !isRefetch,
      isRefetching: isRefetch,
      error: null,
    }));
    try {
      const data = await fetcherRef.current();
      if (!mountedRef.current) return;
      setState({ data, error: null, isLoading: false, isRefetching: false });
      setIsFallback(false);
    } catch (error) {
      if (!mountedRef.current) return;
      const apiError =
        error instanceof ApiError
          ? error
          : new ApiError({ status: 0, message: "Unexpected error occurred." });

      if (fallbackRef.current !== undefined) {
        console.warn(
          "[Bharat Earth] Live request failed — falling back to simulated data.",
          apiError
        );
        const data =
          typeof fallbackRef.current === "function"
            ? (fallbackRef.current as () => T)()
            : (fallbackRef.current as T);
        setState({ data, error: null, isLoading: false, isRefetching: false });
        setIsFallback(true);
        return;
      }

      setState((prev) => ({ ...prev, error: apiError, isLoading: false, isRefetching: false }));
      setIsFallback(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    if (enabled) {
      void run(false);
    }
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  const refetch = useCallback(() => run(true), [run]);

  return { ...state, refetch, isFallback };
}
