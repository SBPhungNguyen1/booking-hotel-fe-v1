"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  MapPin,
  Star,
  CalendarDays,
  Users,
  ArrowRight,
  Building2,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HotelSearchBar from "@/features/public-hotels/components/HotelSearchBar";
import PublicHotelCard from "@/features/public-hotels/components/PublicHotelCard";
import usePublicHotel from "@/features/public-hotels/hooks/use-public-hotel";
import { Skeleton } from "@/components/ui/skeleton";

const BENEFITS = [
  {
    icon: MapPin,
    titleKey: "benefit_selection_title",
    descKey: "benefit_selection_desc",
  },
  {
    icon: Star,
    titleKey: "benefit_transparency_title",
    descKey: "benefit_transparency_desc",
  },
  {
    icon: CalendarDays,
    titleKey: "benefit_booking_title",
    descKey: "benefit_booking_desc",
  },
  {
    icon: Users,
    titleKey: "benefit_manage_title",
    descKey: "benefit_manage_desc",
  },
];

const STEPS = [
  { titleKey: "step_discover_title", descKey: "step_discover_desc" },
  { titleKey: "step_compare_title", descKey: "step_compare_desc" },
  { titleKey: "step_book_title", descKey: "step_book_desc" },
  { titleKey: "step_manage_title", descKey: "step_manage_desc" },
];

export default function PublicHomePage() {
  const t = useTranslations("public_home");
  const th = useTranslations("public_hotel");

  const { usePublicHotelList } = usePublicHotel();
  const { data, isLoading, isError } = usePublicHotelList({
    page: 1,
    limit: 6,
    sort_by: "created_at",
    sort_order: "DESC",
    include: "images",
  });

  const hotels = data?.data?.items ?? [];

  return (
    <div className="min-h-svh flex flex-col bg-white dark:bg-[#14181f]">
      {/* ================= Hero ================= */}
      <section className="bg-[#003580] text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-16 lg:py-20">
          <div className="lg:max-w-2xl">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#6bb9f0]">
              {t("kicker")}
            </h2>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-tight">
              {t("hero_title")}
            </h1>
            <p className="mt-4 text-lg text-[#d7e3f5] leading-relaxed max-w-xl lg:max-w-none">
              {t("hero_description")}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/hotels"
                aria-label={t("hero_cta_explore")}
                className="flex-1 flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#003580] shadow-sm hover:bg-[#f0f6ff] transition-colors"
              >
                {t("hero_cta_explore")} <ArrowRight className="h-4 w-4" />
              </Link>
              <Button
                nativeButton={false}
                render={<Link href="/register" />}
                className="flex-1 rounded-sm"
              >
                {t("hero_cta_list")}
              </Button>
            </div>

            {/* Integrated hotel search entry point */}
            <div className="mt-10">
              <HotelSearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* ================= Featured Hotels ================= */}
      <section className="bg-[#f2f2f2] dark:bg-[#14181f] py-12">
        <div className="mx-auto w-full max-w-7xl px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#003580] dark:text-white">
                {t("featured_title")}
              </h2>
              <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
                {th("subtitle")}
              </p>
            </div>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071c2] hover:text-[#003580] dark:text-[#6bb9f0] dark:hover:text-white"
            >
              {t("featured_view_all")} <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((index) => (
                <Skeleton key={index} className="h-[420px]" />
              ))}
            </div>
          ) : isError || hotels.length === 0 ? (
            <div className="rounded-md border border-dashed border-[#b8d2f0] bg-white p-12 text-center dark:border-white/15 dark:bg-[#1c1f26]">
              <h3 className="text-lg font-bold text-[#003580] dark:text-white">
                {t("featured_empty")}
              </h3>
              <Link
                href="/hotels"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071c2] hover:text-[#003580] dark:text-[#6bb9f0] dark:hover:text-white"
              >
                {t("featured_view_all")} <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {hotels.map((hotel) => (
                <PublicHotelCard
                  key={hotel.id}
                  hotel={hotel}
                  layout="vertical"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= Why Choose BookingHotel ================= */}
      <section className="py-12">
        <div className="mx-auto w-full max-w-7xl px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#003580] dark:text-white">
              {t("why_title")}
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => (
              <Card
                key={benefit.titleKey}
                className="text-center hover:shadow-md transition-shadow"
              >
                <CardHeader className="flex flex-col items-center gap-2 py-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ebf3ff] text-[#0071c2] dark:bg-[#0071c2]/20 dark:text-[#6bb9f0]">
                    <benefit.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">
                    {t(benefit.titleKey)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t(benefit.descKey)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ================= How It Works ================= */}
      <section className="bg-[#f2f2f2] dark:bg-[#14181f] py-12">
        <div className="mx-auto w-full max-w-7xl px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-[#003580] dark:text-white">
              {t("how_title")}
            </h2>
          </div>
          <ol className="grid gap-8 md:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.titleKey}
                className="flex flex-col items-center gap-3 text-center"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#003580] text-white font-semibold">
                  {index + 1}
                </div>
                <h3 className="text-base font-bold text-[#003580] dark:text-white">
                  {t(step.titleKey)}
                </h3>
                <p className="text-sm text-[#595959] dark:text-gray-400 leading-relaxed">
                  {t(step.descKey)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= Final CTA ================= */}
      <section className="bg-[#003580] text-white py-16">
        <div className="mx-auto w-full max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            {t("final_title")}
          </h2>
          <p className="mt-3 text-lg text-[#d7e3f5] leading-relaxed">
            {t("final_desc")}
          </p>
          <Link
            href="/hotels"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-white px-8 py-3 text-sm font-semibold text-[#003580] shadow-sm hover:bg-[#f0f6ff] transition-colors"
          >
            {t("final_cta")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
