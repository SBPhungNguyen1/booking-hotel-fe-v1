"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, BedDouble, Building2, Clock, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import { slugify } from "@/features/categories/utils/category-slug";

import useHotel from "../hooks/use-hotel";
import {
  HotelPartnerCreateSchema,
  type HotelPartnerCreateFormValues,
} from "../types/hotel.type";
import { createHotelErrorMap } from "../utils/hotel-validation";
import HotelTypeSelect from "./HotelTypeSelect";

const MY_HOTELS_URI = "/partner/hotels";

export default function HotelPartnerCreatePage() {
  const t = useTranslations("hotel_form");
  const tc = useTranslations("common");
  const router = useRouter();

  const { useHotelPartnerCreate } = useHotel();
  const { mutate: createHotel, isPending } = useHotelPartnerCreate();

  // Keep track of manual slug edits so auto-generation never overwrites them.
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<HotelPartnerCreateFormValues>({
    resolver: zodResolver(HotelPartnerCreateSchema, {
      error: createHotelErrorMap(t),
    }),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      hotel_type: "HOTEL",
      address: "",
      ward: "",
      district: "",
      city: "",
      country: "",
      latitude: 0,
      longitude: 0,
      check_in_time: "14:00",
      check_out_time: "12:00",
    },
  });

  const hotelType = useWatch({ control, name: "hotel_type" });

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (slugTouched) return;

    setValue("slug", slugify(event.target.value), {
      shouldDirty: true,
    });
  };

  const onSubmit = (data: HotelPartnerCreateFormValues) => {
    const payload: HotelPartnerCreateFormValues = {
      ...data,
      description: data.description?.trim() ? data.description.trim() : null,
      ward: data.ward?.trim() ? data.ward.trim() : null,
    };

    createHotel(payload, {
      onSuccess: (response) => {
        toast.add({
          type: "success",
          description: t("create.success"),
          priority: "high",
        });

        const createdId = response?.data?.id;

        router.push(
          createdId ? `${MY_HOTELS_URI}/${createdId}` : MY_HOTELS_URI
        );
      },
    });
  };

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(MY_HOTELS_URI)}
          className="shrink-0"
          aria-label={t("back_to_hotels")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("create.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("create.subtitle")}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
          {/* Basic information */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              <Building2 className="h-5 w-5" />
              {t("basic_information")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">{t("name")}</Label>

                <Input
                  id="name"
                  placeholder={t("placeholders.name")}
                  {...register("name", { onChange: handleNameChange })}
                />

                <ErrorInput inputError={errors.name} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug">{t("slug")}</Label>

                <Input
                  id="slug"
                  placeholder={t("placeholders.slug")}
                  {...register("slug", {
                    onChange: () => setSlugTouched(true),
                  })}
                />

                <p className="text-xs text-[#595959] dark:text-gray-400">
                  {t("slug_hint")}
                </p>

                <ErrorInput inputError={errors.slug} />
              </div>

              <HotelTypeSelect
                label={t("hotel_type")}
                placeholder={t("select_hotel_type")}
                value={hotelType}
                onChange={(value) =>
                  setValue("hotel_type", value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                error={errors.hotel_type}
              />

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="description">{t("description")}</Label>

                <Textarea
                  id="description"
                  rows={4}
                  placeholder={t("placeholders.description")}
                  {...register("description")}
                />

                <ErrorInput inputError={errors.description} />
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="border-t border-[#e7e7e7] pt-5 dark:border-white/10">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              <MapPin className="h-5 w-5" />
              {t("address_information")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">{t("address")}</Label>

                <Input
                  id="address"
                  placeholder={t("placeholders.address")}
                  autoComplete="street-address"
                  {...register("address")}
                />

                <ErrorInput inputError={errors.address} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ward">{t("ward")}</Label>

                <Input
                  id="ward"
                  placeholder={t("placeholders.ward")}
                  {...register("ward")}
                />

                <ErrorInput inputError={errors.ward} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="district">{t("district")}</Label>

                <Input
                  id="district"
                  placeholder={t("placeholders.district")}
                  {...register("district")}
                />

                <ErrorInput inputError={errors.district} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">{t("city")}</Label>

                <Input
                  id="city"
                  placeholder={t("placeholders.city")}
                  {...register("city")}
                />

                <ErrorInput inputError={errors.city} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="country">{t("country")}</Label>

                <Input
                  id="country"
                  placeholder={t("placeholders.country")}
                  {...register("country")}
                />

                <ErrorInput inputError={errors.country} />
              </div>
            </div>
          </div>

          {/* Coordinates */}
          <div className="border-t border-[#e7e7e7] pt-5 dark:border-white/10">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              <BedDouble className="h-5 w-5" />
              {t("coordinates")}
            </h2>

            <p className="mb-3 text-xs text-[#595959] dark:text-gray-400">
              {t("coordinates_hint")}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="latitude">{t("latitude")}</Label>

                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  {...register("latitude", { valueAsNumber: true })}
                />

                <ErrorInput inputError={errors.latitude} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="longitude">{t("longitude")}</Label>

                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  {...register("longitude", { valueAsNumber: true })}
                />

                <ErrorInput inputError={errors.longitude} />
              </div>
            </div>
          </div>

          {/* Check-in / check-out */}
          <div className="border-t border-[#e7e7e7] pt-5 dark:border-white/10">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#003580] dark:text-white">
              <Clock className="h-5 w-5" />
              {t("stay_times")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="check_in_time">{t("check_in_time")}</Label>

                <Input
                  id="check_in_time"
                  type="time"
                  {...register("check_in_time")}
                />

                <ErrorInput inputError={errors.check_in_time} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="check_out_time">{t("check_out_time")}</Label>

                <Input
                  id="check_out_time"
                  type="time"
                  {...register("check_out_time")}
                />

                <ErrorInput inputError={errors.check_out_time} />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-2 border-t border-[#e7e7e7] pt-5 dark:border-white/10 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => router.push(MY_HOTELS_URI)}
            >
              {tc("actions.cancel")}
            </Button>

            <Button
              type="submit"
              disabled={isPending}
              className="bg-[#0071c2] text-white hover:bg-[#005999]"
            >
              {isPending ? t("creating") : t("create.submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
