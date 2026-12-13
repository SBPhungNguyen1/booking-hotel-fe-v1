"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { CircleFlag } from "react-circle-flags";
import { CalendarDays, Moon, Star, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLangStore } from "@/stores/use-lang-store";

export default function PublicHotelTopBar({
  showCustomerNav = false,
}: {
  showCustomerNav?: boolean;
}) {
  const t = useTranslations("public_hotel");
  const tCustomer = useTranslations("customer_reviews");
  const tc = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  const [isSwitchingLocale, startLocaleSwitch] = useTransition();
  const language = useLangStore((state) => state.language);
  const changeLang = useLangStore((state) => state.changeLang);

  const nextLocale = language === "vi" ? "en" : "vi";
  const nextLocaleLabel =
    nextLocale === "vi" ? tc("language.vietnamese") : tc("language.english");

  const handleToggleLang = () => {
    if (isSwitchingLocale) return;
    changeLang(nextLocale);
    startLocaleSwitch(() => {
      router.refresh();
    });
  };

  const isHotelsActive = pathname.startsWith("/hotels");
  const isBookingsActive = pathname.startsWith("/customer/bookings");
  const isReviewsActive = pathname.startsWith("/customer/reviews");

  return (
    <header className="sticky top-0 z-40 bg-[#003580] text-white shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/hotels"
          className="text-xl font-bold tracking-tight text-white sm:text-2xl"
        >
          Booking<span className="text-[#6bb9f0]">.com</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/hotels"
            aria-current={isHotelsActive ? "page" : undefined}
            className={`rounded-[3px] px-3 py-2 text-sm font-semibold transition-colors ${
              isHotelsActive
                ? "bg-white/15 text-white"
                : "text-white/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            {t("nav_hotels")}
          </Link>

          {showCustomerNav && (
            <>
              <Link
                href="/customer/bookings"
                aria-current={isBookingsActive ? "page" : undefined}
                aria-label={tCustomer("nav_bookings")}
                className={`inline-flex items-center gap-1.5 rounded-[3px] px-2 py-2 text-sm font-semibold transition-colors sm:px-3 ${
                  isBookingsActive
                    ? "bg-white/15 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <CalendarDays className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">
                  {tCustomer("nav_bookings")}
                </span>
              </Link>

              <Link
                href="/customer/reviews"
                aria-current={isReviewsActive ? "page" : undefined}
                aria-label={tCustomer("nav_my_reviews")}
                className={`inline-flex items-center gap-1.5 rounded-[3px] px-2 py-2 text-sm font-semibold transition-colors sm:px-3 ${
                  isReviewsActive
                    ? "bg-white/15 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Star className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">
                  {tCustomer("nav_my_reviews")}
                </span>
              </Link>
            </>
          )}

          <Button
            type="button"
            variant="ghost"
            disabled={isSwitchingLocale}
            className="h-10 gap-2 px-2.5 text-white hover:bg-white/10 hover:text-white"
            aria-label={tc("language.switch_to", {
              language: nextLocaleLabel,
            })}
            title={tc("language.switch_to", { language: nextLocaleLabel })}
            onClick={handleToggleLang}
          >
            <CircleFlag
              countryCode={language === "vi" ? "vn" : "gb"}
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold uppercase tracking-wide">
              {language}
            </span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="relative size-10 text-white hover:bg-white/10 hover:text-white"
            aria-label={tc("theme.toggle")}
            title={tc("theme.toggle")}
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
