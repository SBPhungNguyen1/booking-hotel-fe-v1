"use client";

import { Moon, Sun } from "lucide-react";
import { CircleFlag } from "react-circle-flags";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useLangStore } from "@/stores/use-lang-store";

export function DashboardHeader() {
  const router = useRouter();
  const t = useTranslations("common");

  const [isSwitchingLocale, startLocaleSwitch] = useTransition();

  const { resolvedTheme, setTheme } = useTheme();

  const language = useLangStore((state) => state.language);
  const changeLang = useLangStore((state) => state.changeLang);

  const nextLocale = language === "vi" ? "en" : "vi";

  const nextLocaleLabel =
    nextLocale === "vi" ? t("language.vietnamese") : t("language.english");

  function handleToggleLang() {
    if (isSwitchingLocale) return;

    changeLang(nextLocale);

    startLocaleSwitch(() => {
      router.refresh();
    });
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4">
      {/* Left */}
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger />

        <div className="hidden h-5 w-px bg-border sm:block" />

        <span className="truncate text-sm font-medium">Workspace</span>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-1">
        {/* Theme Toggle */}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="relative size-10 text-muted-foreground hover:text-foreground"
          aria-label={t("theme.toggle")}
          title={t("theme.toggle")}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />

          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

        {/* Language Toggle */}
        <Button
          type="button"
          variant="ghost"
          disabled={isSwitchingLocale}
          className="h-10 gap-2 px-2.5 text-muted-foreground hover:text-foreground"
          aria-label={t("language.switch_to", {
            language: nextLocaleLabel,
          })}
          title={t("language.switch_to", {
            language: nextLocaleLabel,
          })}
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
      </div>
    </header>
  );
}
