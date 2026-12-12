"use client";

import type { PublicRoomItem } from "../types/public-room.type";
import PublicRoomCard from "./PublicRoomCard";

interface PublicRoomListProps {
  rooms: PublicRoomItem[];
  hotelSlug: string;
  detailQuery?: string;
}

export default function PublicRoomList({
  rooms,
  hotelSlug,
  detailQuery,
}: PublicRoomListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {rooms.map((room) => (
        <PublicRoomCard
          key={room.id}
          room={room}
          hotelSlug={hotelSlug}
          detailQuery={detailQuery}
        />
      ))}
    </div>
  );
}
