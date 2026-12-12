import {
  AvailabilityCheckSchema,
  type AvailabilityCheckFormValues,
} from "../types/room-availability.type";
import {
  getStayNights,
  getTodayDateParam,
  isDateParam,
} from "./room-availability-format";

export type AvailabilityCheckErrorCode =
  | "dates_required"
  | "invalid_date"
  | "date_order"
  | "date_past"
  | "rooms_required"
  | "invalid_guests"
  | "invalid_payload";

export interface AvailabilityCheckErrors {
  dates?: AvailabilityCheckErrorCode;
  items?: AvailabilityCheckErrorCode;
  form?: AvailabilityCheckErrorCode;
}

export type AvailabilityCheckValidationResult =
  | { success: true; data: AvailabilityCheckFormValues }
  | { success: false; errors: AvailabilityCheckErrors };

/**
 * Adds the UI-only stay rules (both dates present, chronological, not in the
 * past, at least one room) on top of the existing availability check schema.
 */
export const validateAvailabilityCheck = (
  values: AvailabilityCheckFormValues
): AvailabilityCheckValidationResult => {
  const errors: AvailabilityCheckErrors = {};
  const { check_in_date: checkIn, check_out_date: checkOut } = values;

  if (!checkIn || !checkOut) {
    errors.dates = "dates_required";
  } else if (!isDateParam(checkIn) || !isDateParam(checkOut)) {
    errors.dates = "invalid_date";
  } else if (checkIn < getTodayDateParam()) {
    errors.dates = "date_past";
  } else if (getStayNights(checkIn, checkOut) <= 0) {
    errors.dates = "date_order";
  }

  if (values.items.length === 0) {
    errors.items = "rooms_required";
  }

  const parsed = AvailabilityCheckSchema.safeParse(values);

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      switch (issue.path[0]) {
        case "check_in_date":
        case "check_out_date":
          errors.dates ??= "invalid_date";
          break;

        case "items":
          errors.items ??= "invalid_guests";
          break;

        default:
          errors.form ??= "invalid_payload";
          break;
      }
    }

    return { success: false, errors };
  }

  if (errors.form || errors.items || errors.dates) {
    return { success: false, errors };
  }

  return { success: true, data: parsed.data };
};
