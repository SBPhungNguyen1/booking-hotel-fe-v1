"use client";

import { PublicHeader } from "./PublicHeader";

/**
 * Backwards-compatible alias. The customer area and the public storefront use
 * the same authentication-aware header, so there is only one implementation.
 */
export function CustomerHeader() {
  return <PublicHeader />;
}
