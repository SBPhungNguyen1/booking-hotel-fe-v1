import type { HotelStatus } from "@/features/hotels/types/hotel.type";

import type { HotelAdminDetailItem } from "../types/admin-hotel.type";

export type AdminHotelAction = "approve" | "reject" | "suspend" | "restore";

export const asHotelStatus = (status: string): HotelStatus =>
  status as HotelStatus;

// Moderation transitions enforced by the backend.
export const canApproveHotel = (status: string) =>
  status === "PENDING_APPROVAL";

export const canRejectHotel = (status: string) => status === "PENDING_APPROVAL";

export const canSuspendHotel = (status: string) => status === "APPROVED";

export const canRestoreHotel = (status: string) => status === "SUSPENDED";

export const getAvailableHotelActions = (
  status: string
): AdminHotelAction[] => {
  const actions: AdminHotelAction[] = [];

  if (canApproveHotel(status)) actions.push("approve");
  if (canRejectHotel(status)) actions.push("reject");
  if (canSuspendHotel(status)) actions.push("suspend");
  if (canRestoreHotel(status)) actions.push("restore");

  return actions;
};

export const sortHotelImages = (images: HotelAdminDetailItem["images"]) =>
  [...images].sort((a, b) => a.display_order - b.display_order);
