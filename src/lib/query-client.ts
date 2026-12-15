import { QueryClient } from '@tanstack/react-query';

/** Query client global: cache 5 menit, retry sekali untuk kegagalan jaringan. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
