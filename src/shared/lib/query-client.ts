import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => failureCount < 1 && !(error instanceof DOMException),
      refetchOnWindowFocus: false,
    },
    mutations: { retry: false },
  },
});
