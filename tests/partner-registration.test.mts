import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AuthUser } from "../features/auth/types/auth.type.ts";
import type {
  PartnerCreateFormValues,
  PartnerCreateResponse,
} from "../features/partners/types/partner.type.ts";
import {
  registerPartnerAndSyncSession,
  syncPartnerSession,
} from "../features/partners/utils/partner-registration.ts";
import {
  getDefaultLandingPath,
  getEffectiveRole,
  normalizeRoles,
} from "../lib/auth/roles.ts";

const FORM_VALUES: PartnerCreateFormValues = {
  business_name: "Sunny Hotel Co.",
  business_phone: "0901234567",
  business_email: "owner@sunny.example",
  tax_code: "0312345678",
};

const partnerResponse = {
  code: 201,
  message: "Created",
  data: { id: "partner-1" },
} as unknown as PartnerCreateResponse;

// Simulates the user built from the backend-issued refreshed token:
// role claims pass through normalizeRoles exactly like decodeAccessToken
// and the auth store do.
const makeRefreshedUser = (roles: unknown): AuthUser => ({
  id: "user-1",
  email: "customer@example.com",
  full_name: "Existing Customer",
  avatar_url: null,
  roles: normalizeRoles(roles),
});

describe("registerPartnerAndSyncSession", () => {
  it("creates the partner, then refreshes the session and returns the refreshed user with both roles", async () => {
    const calls: string[] = [];
    let createdWith: PartnerCreateFormValues | undefined;

    const result = await registerPartnerAndSyncSession(
      {
        createPartner: async (data) => {
          calls.push("create");
          createdWith = data;
          return partnerResponse;
        },
        refreshSession: async () => {
          calls.push("refresh");
          return makeRefreshedUser(["CUSTOMER", "PARTNER"]);
        },
      },
      FORM_VALUES
    );

    assert.deepEqual(calls, ["create", "refresh"]);
    assert.deepEqual(createdWith, FORM_VALUES);
    assert.equal(result.partner, partnerResponse);

    if (!result.sessionSynced) {
      assert.fail("expected the registration to be session-synced");
    }

    // CUSTOMER is preserved and PARTNER is added by the backend.
    assert.deepEqual(result.user.roles, ["PARTNER", "CUSTOMER"]);
    assert.ok(result.user.roles.includes("CUSTOMER"));
    assert.ok(result.user.roles.includes("PARTNER"));
    assert.equal(result.user.id, "user-1");

    // The refreshed roles resolve to the Partner Portal landing page.
    assert.equal(
      getDefaultLandingPath(result.user.roles),
      "/partner/dashboard"
    );
  });

  it("does not trigger a refresh when partner creation fails", async () => {
    let refreshCalls = 0;

    await assert.rejects(
      registerPartnerAndSyncSession(
        {
          createPartner: async () => {
            throw new Error("Partner profile already exists");
          },
          refreshSession: async () => {
            refreshCalls += 1;
            return makeRefreshedUser(["CUSTOMER", "PARTNER"]);
          },
        },
        FORM_VALUES
      ),
      /Partner profile already exists/
    );

    assert.equal(refreshCalls, 0);
  });

  it("does not retry partner creation when the refresh fails and preserves the created partner", async () => {
    let createCalls = 0;
    const refreshError = new Error("Unable to refresh the session");

    const result = await registerPartnerAndSyncSession(
      {
        createPartner: async () => {
          createCalls += 1;
          return partnerResponse;
        },
        refreshSession: async () => {
          throw refreshError;
        },
      },
      FORM_VALUES
    );

    assert.equal(createCalls, 1);
    assert.equal(result.partner, partnerResponse);

    if (result.sessionSynced) {
      assert.fail("expected the session sync to be reported as failed");
    }

    // The UI maps this branch to a registration-succeeded warning.
    assert.equal(result.refreshError, refreshError);
  });

  it("reports session-sync failure when the refreshed token has no PARTNER role", async () => {
    let createCalls = 0;

    const result = await registerPartnerAndSyncSession(
      {
        createPartner: async () => {
          createCalls += 1;
          return partnerResponse;
        },
        refreshSession: async () => makeRefreshedUser(["CUSTOMER"]),
      },
      FORM_VALUES
    );

    assert.equal(createCalls, 1);

    if (result.sessionSynced) {
      assert.fail("expected sync failure without the PARTNER role");
    }

    assert.match(String(result.refreshError), /PARTNER/);
  });
});

describe("syncPartnerSession (retry path)", () => {
  it("returns the refreshed user when the retry refresh succeeds", async () => {
    const result = await syncPartnerSession(async () =>
      makeRefreshedUser(["PARTNER", "CUSTOMER"])
    );

    if (!result.sessionSynced) {
      assert.fail("expected the retry sync to succeed");
    }

    assert.deepEqual(result.user.roles, ["PARTNER", "CUSTOMER"]);
    assert.equal(
      getDefaultLandingPath(result.user.roles),
      "/partner/dashboard"
    );
  });

  it("returns a failure result instead of throwing when the retry refresh fails", async () => {
    const refreshError = new Error("Unable to refresh the session");
    const result = await syncPartnerSession(async () => {
      throw refreshError;
    });

    if (result.sessionSynced) {
      assert.fail("expected the retry sync to fail");
    }

    assert.equal(result.refreshError, refreshError);
  });
});

describe("existing role normalization and landing guards", () => {
  it("normalizes case, duplicates and unknown roles deterministically", () => {
    assert.deepEqual(normalizeRoles(["customer", "PARTNER", "partner"]), [
      "PARTNER",
      "CUSTOMER",
    ]);
    assert.deepEqual(normalizeRoles(["UNKNOWN", null, 42]), []);
    assert.deepEqual(normalizeRoles("customer"), ["CUSTOMER"]);
  });

  it("keeps the CUSTOMER landing behavior when only CUSTOMER is present", () => {
    const roles = normalizeRoles(["CUSTOMER"]);

    assert.equal(getEffectiveRole(roles), "CUSTOMER");
    assert.equal(getDefaultLandingPath(roles), "/customer/bookings");
  });

  it("prefers PARTNER over CUSTOMER for the effective role and landing page", () => {
    const roles = normalizeRoles(["CUSTOMER", "PARTNER"]);

    assert.equal(getEffectiveRole(roles), "PARTNER");
    assert.equal(getDefaultLandingPath(roles), "/partner/dashboard");
  });

  it("falls back to home when there are no roles", () => {
    assert.equal(getDefaultLandingPath([]), "/");
  });
});
