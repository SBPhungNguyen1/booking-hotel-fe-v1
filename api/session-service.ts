const SESSION_ENDPOINT = "/api/session";
const SESSION_TIMEOUT_MS = 5000;

export const SessionService = {
  establish: async (accessToken: string): Promise<boolean> => {
    if (typeof window === "undefined") return false;

    try {
      const response = await fetch(SESSION_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accessToken }),
        credentials: "same-origin",
        cache: "no-store",
        signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
      });

      return response.ok;
    } catch {
      return false;
    }
  },

  clear: async (): Promise<void> => {
    if (typeof window === "undefined") return;

    try {
      await fetch(SESSION_ENDPOINT, {
        method: "DELETE",
        credentials: "same-origin",
        cache: "no-store",
        signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
      });
    } catch {
      // Best effort. An expired signed cookie is ignored by the Proxy.
    }
  },
};
