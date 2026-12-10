import { Star } from "lucide-react";

import { parseStarRating } from "../utils/public-hotel-options";

interface PublicHotelStarsProps {
  value: number | string | null;
  className?: string;
}

export default function PublicHotelStars({
  value,
  className = "h-4 w-4",
}: PublicHotelStarsProps) {
  const rating = parseStarRating(value);

  if (!rating) return null;

  const fullStars = Math.min(5, Math.max(1, Math.round(rating)));

  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} / 5`}
    >
      {Array.from({ length: fullStars }).map((_, index) => (
        <Star
          key={index}
          className={`${className} fill-[#febb02] text-[#febb02]`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
