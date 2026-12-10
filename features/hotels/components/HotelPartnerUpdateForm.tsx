"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BedDouble, Building2, Clock, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ErrorInput from "@/components/ErrorInput";
import { toast } from "@/components/ui/toast";

import useHotel from "../hooks/use-hotel";
import {
  HotelPartnerUpdateSchema,
  type HotelPartnerItem,
  type HotelPartnerUpdateFormValues,
  type HotelType,
} from "../types/hotel.type";
import { createHotelErrorMap } from "../utils/hotel-validation";
import HotelTypeSelect from "./HotelTypeSelect";

const MY_HOTELS_URI = "/partner/hotels";

interface HotelPartnerUpdateFormProps {
  hotel: HotelPartnerItem;
}

export const normalizeTime = (value: string): string => {
  if (!value) return "";
  return value.slice(0, 5);
};

export default function HotelPartnerUpdateForm({
  hotel,
}: HotelPartnerUpdateFormProps) {
  const t = useTranslations("hotel_form");
  const tc = useTranslations("common");
  const router = useRouter();

  const { useHotelPartnerUpdate } = useHotel();
  const { mutate: updateHotel, isPending: isUpdating } =
    useHotelPartnerUpdate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<HotelPartnerUpdateFormValues>({
    resolver: zodResolver(HotelPartnerUpdateSchema, {
      error: createHotelErrorMap(t),
    }),
    defaultValues: {
      name: hotel.name,
      slug: hotel.slug,
      description: hotel.description ?? "",
      hotel_type: hotel.hotel_type,
      address: hotel.address,
      ward: hotel.ward ?? "",
      district: hotel.district,
      city: hotel.city,
      country: hotel.country,
      // The API returns coordinates as strings.
      latitude: Number(hotel.latitude),
      longitude: Number(hotel.longitude),
      check_in_time: normalizeTime(hotel.check_in_time),
      check_out_time: normalizeTime(hotel.check_out_time),
    },
  });

  const hotelType = useWatch({ control, name: "hotel_type" });

  const onSubmit = (data: HotelPartnerUpdateFormValues) => {
    const payload: HotelPartnerUpdateFormValues = {
      ...data,
      description: data.description?.trim() ? data.description.trim() : null,
      ward: data.ward?.trim() ? data.ward.trim() : null,
    };

    updateHotel(
      {
        id: hotel.id,
        data: payload,
      },
      {
        onSuccess: () => {
          toast.add({
            type: "success",
            description: t("update.success"),
            priority: "high",
          });

          router.push(`${MY_HOTELS_URI}/${hotel.id}`);
        },
      }
    );
  };

  return (
    <div className="rounded-md border border-[#e7e7e7] bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#1c1f26] sm:p-6">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                {...register("name")}
              />

              <ErrorInput inputError={errors.name} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slug">{t("slug")}</Label>

              <Input
                id="slug"
                placeholder={t("placeholders.slug")}
                {...register("slug")}
              />

              <p className="text-xs text-[#595959] dark:text-gray-400">
                {t("slug_hint")}
              </p>

              <ErrorInput inputError={errors.slug} />
            </div>

            <HotelTypeSelect
              label={t("hotel_type")}
              placeholder={t("select_hotel_type")}
              value={hotelType ?? ""}
              onChange={(value: HotelType) =>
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
            disabled={isUpdating}
            onClick={() => router.push(`${MY_HOTELS_URI}/${hotel.id}`)}
          >
            {tc("actions.cancel")}
          </Button>

          <Button
            type="submit"
            disabled={isUpdating}
            className="bg-[#0071c2] text-white hover:bg-[#005999]"
          >
            {isUpdating ? t("updating") : t("update.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
