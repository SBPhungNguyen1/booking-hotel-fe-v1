"use client";
import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/errors";

const MAX_QUERY_RETRIES = 1;

const shouldRetryQuery = (failureCount: number, error: unknown) => {
  if (
    error instanceof ApiError &&
    (error.statusCode === 401 || error.statusCode === 403)
  ) {
    return false;
  }

  return failureCount < MAX_QUERY_RETRIES;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      retry: shouldRetryQuery,
    },
    mutations: {
      retry: false,
    },
  },
});

export default queryClient;
