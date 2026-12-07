import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("index");

  return (
    <div className="fixed bottom-0 flex h-[5vh] w-full flex-row items-center justify-center bg-gray-200 text-xs italic">
      {t("footer.copyright", { year: new Date().getFullYear() })}
    </div>
  );
}
