import { create } from "zustand";

import { normalizeRoles, type AppRole } from "@/lib/auth/roles";
import type { AuthUser, AuthStatus } from "../types/auth.type";

interface AuthStoreState {
  status: AuthStatus;
  user: AuthUser | null;
  roles: AppRole[];
  setLoading: () => void;
  setAuthenticated: (user: AuthUser) => void;
  setUnauthenticated: () => void;
}

/**
 * The only client-side source of authentication state. Components read this
 * store; login/logout/token refresh write to it through the session service.
 */
export const useAuthStore = create<AuthStoreState>()((set) => ({
  // `loading` is the SSR and first-client-render value, so the navigation
  // shell never flashes Login/Register before the session is resolved.
  status: "loading",
  user: null,
  roles: [],

  setLoading: () => set({ status: "loading" }),

  setAuthenticated: (user) => {
    const roles = normalizeRoles(user.roles);

    set({
      status: "authenticated",
      user: { ...user, roles },
      roles,
    });
  },

  setUnauthenticated: () =>
    set({ status: "unauthenticated", user: null, roles: [] }),
}));
