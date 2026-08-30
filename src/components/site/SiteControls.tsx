import { Check, Languages, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { flagUrl, LANGUAGES, useSitePreferences } from "@/lib/site-preferences";

function FlagImg({ iso, label, className }: { iso: string; label?: string; className?: string }) {
  return (
    <img
      src={flagUrl(iso)}
      alt={label ?? ""}
      width={20}
      height={14}
      loading="lazy"
      className={`inline-block h-[14px] w-5 shrink-0 rounded-[3px] object-cover ${className ?? ""}`}
    />
  );
}

export function SiteControls() {
  const { language, setLanguage, theme, setTheme, t } = useSitePreferences();
  const current = LANGUAGES.find((item) => item.code === language);

  if (!current) return null;

  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 rounded-full text-muted-foreground sm:size-9"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? t("lightMode") : t("darkMode")}
        title={theme === "dark" ? t("lightMode") : t("darkMode")}
      >
        {theme === "dark" ? <Sun /> : <Moon />}
      </Button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 rounded-full px-1.5 text-muted-foreground sm:h-9 sm:px-2" aria-label={t("language")}>
            <FlagImg iso={current.iso} label={current.label} />
            <Languages className="hidden sm:block" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          collisionPadding={12}
          className="w-44 border-border bg-popover text-popover-foreground shadow-xl"
        >
          <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
          {LANGUAGES.map((item) => (
            <DropdownMenuItem key={item.code} onSelect={() => setLanguage(item.code)} className="min-h-9 cursor-pointer gap-2">
              <FlagImg iso={item.iso} label={item.label} />
              <span className="flex-1">{item.label}</span>
              {language === item.code && <Check className="text-primary" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
