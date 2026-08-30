import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { categoriesQuery, categoryTree, settingsQuery } from "@/lib/site-data";
import { useSitePreferences } from "@/lib/site-preferences";
import { useAutoTranslate } from "@/lib/auto-translate";
import { BrandMark } from "./BrandMark";
import { SiteControls } from "./SiteControls";

export function SiteHeader() {
  const { data: settings } = useQuery(settingsQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const { t } = useSitePreferences();
  const { tr } = useAutoTranslate();

  const tree = categoryTree((categories ?? []).filter((c) => c.show_in_menu));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpenSearch(false);
    navigate({ to: "/services", search: { q: term || undefined, category: undefined } as never });
  }

  return (
    <header className="sticky top-0 z-40 px-2 pt-1.5 sm:px-4 sm:pt-2">
      <div className="mx-auto grid h-12 w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-background/85 px-2.5 shadow-lg backdrop-blur-md sm:h-14 sm:gap-3 sm:px-3 lg:grid-cols-[auto_minmax(0,1fr)_auto]">


        <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={settings.site_name ?? "Safe Service"} className="h-7 w-auto max-w-24 object-contain sm:h-8 sm:max-w-36" />
          ) : (
            <BrandMark />
          )}
          <span className="truncate font-display text-lg font-bold sm:text-xl">Safe</span>
        </Link>

        <nav className="mx-auto hidden min-w-0 items-center gap-0.5 lg:flex">
          {tree.map((cat) => (
            <div key={cat.id} className="group relative">
              <Link
                to="/category/$slug"
                params={{ slug: cat.slug }}
                className="inline-block rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-primary/10 text-primary" }}

              >
                {tr(cat.name)}
              </Link>
              {cat.children.length > 0 && (
                <div className="invisible absolute left-0 top-full z-50 min-w-48 translate-y-1 rounded-xl border border-border bg-popover p-1.5 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {cat.children.map((child) => (
                    <Link
                      key={child.id}
                      to="/category/$slug"
                      params={{ slug: child.slug }}
                      className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      {tr(child.name)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
        <form onSubmit={submit} className="items-center xl:flex">
          <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 focus-within:border-primary/60">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={t("search")}
              aria-label="Search services"
              className="w-32 bg-transparent text-sm outline-none placeholder:text-muted-foreground xl:focus:w-44"
            />
          </div>
        </form>
        <SiteControls />
        </div>

        <div className="flex items-center justify-end gap-0 lg:hidden">
          <SiteControls />
          <Button type="button" variant="ghost" size="icon" aria-label={t("search")} onClick={() => setOpenSearch((v) => !v)} className="rounded-full text-muted-foreground">
            <Search className="size-5" />
          </Button>
        </div>
      </div>

      {openSearch && (
        <form onSubmit={submit} className="mx-auto mt-2 w-full max-w-7xl rounded-2xl border border-border bg-popover p-3 shadow-lg lg:hidden">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t("search")}
            aria-label="Search services"
            className="w-full rounded-full border border-border bg-surface px-4 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </form>
      )}

    </header>
  );
}
