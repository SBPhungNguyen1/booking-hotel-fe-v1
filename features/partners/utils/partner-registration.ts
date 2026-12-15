import type { AuthUser } from "@/features/auth/types/auth.type";

import type {
  PartnerCreateFormValues,
  PartnerCreateResponse,
} from "../types/partner.type";

/**
 * Refreshes the authenticated session and reports whether the refreshed
 * user actually carries the PARTNER role granted by the backend. The roles
 * always come from the refreshed session (ultimately the backend-issued
 * token); they are never appended or assumed on the frontend.
 */
export type PartnerSessionSyncResult =
  | { sessionSynced: true; user: AuthUser }
  | { sessionSynced: false; refreshError: unknown };

export type PartnerRegistrationResult =
  | {
      partner: PartnerCreateResponse;
      sessionSynced: true;
      user: AuthUser;
    }
  | {
      partner: PartnerCreateResponse;
      sessionSynced: false;
      refreshError: unknown;
    };

export interface PartnerRegistrationDeps {
  createPartner: (
    data: PartnerCreateFormValues
  ) => Promise<PartnerCreateResponse>;
  refreshSession: () => Promise<AuthUser>;
}

export const hasPartnerRole = (user: AuthUser): boolean =>
  user.roles.includes("PARTNER");

export const syncPartnerSession = async (
  refreshSession: () => Promise<AuthUser>
): Promise<PartnerSessionSyncResult> => {
  try {
    const user = await refreshSession();

    if (!hasPartnerRole(user)) {
      return {
        sessionSynced: false,
        refreshError: new Error(
          "Refreshed session does not include the PARTNER role"
        ),
      };
    }

    return { sessionSynced: true, user };
  } catch (refreshError) {
    return { sessionSynced: false, refreshError };
  }
};

/**
 * Creates the Partner Profile and then refreshes the auth session so the
 * promoted roles issued by the backend take effect without re-login.
 *
 * - Partner creation failure rejects and `refreshSession` is never called.
 * - Refresh failure never retries partner creation and never rejects: the
 *   already-created profile is preserved in the result with
 *   `sessionSynced: false` so the UI can offer sync recovery instead of
 *   incorrectly reporting a failed registration.
 */
export const registerPartnerAndSyncSession = async (
  deps: PartnerRegistrationDeps,
  data: PartnerCreateFormValues
): Promise<PartnerRegistrationResult> => {
  const partner = await deps.createPartner(data);
  const sync = await syncPartnerSession(deps.refreshSession);

  if (sync.sessionSynced) {
    return { partner, sessionSynced: true, user: sync.user };
  }

  return { partner, sessionSynced: false, refreshError: sync.refreshError };
};
