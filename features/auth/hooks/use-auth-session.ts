import { useAuthStore } from "../store/auth-store";
import type { AuthSession } from "../types/auth.type";

/**
 * Read the normalized session. Every consumer (headers, sidebars, guards)
 * reads the same Zustand store, so login/logout/refresh updates all of them in
 * the same render pass.
 */
export const useAuthSession = (): AuthSession => {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const roles = useAuthStore((state) => state.roles);

  return {
    status,
    isAuthenticated: status === "authenticated",
    isLoading: status === "loading",
    user,
    roles,
  };
};
