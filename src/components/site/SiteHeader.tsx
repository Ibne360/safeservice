import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";

import { categoriesQuery, categoryTree, settingsQuery } from "@/lib/site-data";

export function SiteHeader() {
  const { data: settings } = useQuery(settingsQuery);
  const { data: categories } = useQuery(categoriesQuery);
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [openMenu, setOpenMenu] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);

  const tree = categoryTree((categories ?? []).filter((c) => c.show_in_menu));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpenSearch(false);
    navigate({ to: "/services", search: { q: term || undefined, category: undefined } as never });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          aria-label="Menu"
          onClick={() => setOpenMenu((v) => !v)}
          className="-ml-1 rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
        >
          {openMenu ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link to="/" className="flex items-center gap-2.5">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={settings.site_name ?? "Logo"} className="h-8 w-auto" />
          ) : (
            <span className="grid size-8 place-items-center rounded-lg bg-primary font-display text-base font-bold text-primary-foreground">
              {(settings?.logo_text ?? "S").trim().charAt(0)}
            </span>
          )}
          <span className="font-display text-lg font-semibold tracking-tight">
            {settings?.logo_text ?? settings?.site_name ?? "Safe Service"}
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 lg:flex">
          {tree.map((cat) => (
            <div key={cat.id} className="group relative">
              <Link
                to="/category/$slug"
                params={{ slug: cat.slug }}
                className="inline-block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                {cat.name}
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
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <form onSubmit={submit} className="ml-auto hidden items-center lg:flex">
          <div className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 focus-within:border-primary/60">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="সার্ভিস খুঁজুন..."
              aria-label="Search services"
              className="w-36 bg-transparent text-sm outline-none placeholder:text-muted-foreground focus:w-52"
            />
          </div>
        </form>

        <button
          type="button"
          aria-label="Search"
          onClick={() => setOpenSearch((v) => !v)}
          className="ml-auto rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden"
        >
          <Search className="size-5" />
        </button>
      </div>

      {openSearch && (
        <form onSubmit={submit} className="border-t border-border px-4 py-3 lg:hidden">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="সার্ভিস খুঁজুন..."
            aria-label="Search services"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </form>
      )}

      {openMenu && (
        <div className="border-t border-border px-4 py-3 lg:hidden">
          {tree.map((cat) => (
            <div key={cat.id} className="py-1">
              <Link
                to="/category/$slug"
                params={{ slug: cat.slug }}
                onClick={() => setOpenMenu(false)}
                className="block py-1.5 text-sm font-medium"
              >
                {cat.name}
              </Link>
              <div className="ml-3 border-l border-border pl-3">
                {cat.children.map((child) => (
                  <Link
                    key={child.id}
                    to="/category/$slug"
                    params={{ slug: child.slug }}
                    onClick={() => setOpenMenu(false)}
                    className="block py-1 text-sm text-muted-foreground"
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
