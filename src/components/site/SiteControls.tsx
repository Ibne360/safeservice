import { Check, Languages, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LANGUAGES, useSitePreferences } from "@/lib/site-preferences";

export function SiteControls() {
  const { language, setLanguage, theme, setTheme, t } = useSitePreferences();
  const current = LANGUAGES.find((item) => item.code === language) ?? { flag: "🇧🇩" };

  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="rounded-full text-muted-foreground"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? t("lightMode") : t("darkMode")}
        title={theme === "dark" ? t("lightMode") : t("darkMode")}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="rounded-full px-2 text-muted-foreground" aria-label={t("language")}>
            <span className="text-base leading-none">{current.flag}</span>
            <Languages className="hidden sm:block" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
          {LANGUAGES.map((item) => (
            <DropdownMenuItem key={item.code} onSelect={() => setLanguage(item.code)} className="min-h-9 cursor-pointer">
              <span className="text-base">{item.flag}</span>
              <span className="flex-1">{item.label}</span>
              {language === item.code && <Check className="text-primary" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}