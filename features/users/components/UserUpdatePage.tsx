"use client";

import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

import useUser from "../hooks/use-user";
import UserUpdateForm from "../components/UserUpdateForm";

const USERS_URI = "/admin/users";

export default function UserUpdatePage() {
  const t = useTranslations("index");

  const router = useRouter();
  const params = useParams<{ id: string }>();
  const userId = params.id;

  const { useUserDetail } = useUser();

  const { data: userResponse, isLoading, isError } = useUserDetail(userId);

  if (isLoading) {
    return (
      <div className="p-5 text-sm text-gray-500">
        {t("user_form.loading_user")}
      </div>
    );
  }

  if (isError || !userResponse) {
    return (
      <div className="space-y-4 p-5">
        <p className="text-sm text-red-500">{t("user_form.load_user_error")}</p>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(USERS_URI)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("user_form.back_to_users")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 p-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => router.push(USERS_URI)}
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div>
          <h1 className="text-xl font-bold text-[#003580] dark:text-gray-50 sm:text-2xl">
            {t("user_form.update.title")}
          </h1>

          <p className="mt-1 text-sm text-[#595959] dark:text-gray-400">
            {t("user_form.update.subtitle")}
          </p>
        </div>
      </div>

      {/* Only render after user detail is available */}
      <UserUpdateForm user={userResponse.data} />
    </div>
  );
}
