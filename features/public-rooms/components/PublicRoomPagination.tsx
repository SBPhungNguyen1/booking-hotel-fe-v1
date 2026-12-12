"use client";

import PublicHotelPagination from "@/features/public-hotels/components/PublicHotelPagination";

interface PublicRoomPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/**
 * The listing pagination behaviour is identical to the public hotel list, so
 * the existing component is reused rather than duplicated.
 */
export default function PublicRoomPagination(
  props: PublicRoomPaginationProps
) {
  return <PublicHotelPagination {...props} />;
}
