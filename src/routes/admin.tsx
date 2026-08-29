import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { ExternalLink, FileText, Image, LayoutDashboard, LogOut, Menu, PackageOpen, Tags } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/site/BrandMark";
import { PrimaryButton, TextInput } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Panel — Safe Service" },
      { name: "description", content: "Safe Service অ্যাডমিন প্যানেল — কনটেন্ট ও সার্ভিস ব্যবস্থাপনা।" },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin Panel — Safe Service" },
      { property: "og:description", content: "Safe Service অ্যাডমিন প্যানেল।" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", caption: "সাইট সেটিংস", icon: LayoutDashboard, exact: true },
  { to: "/admin/banners", label: "Hero banners", caption: "প্রচার ব্যানার", icon: Image },
  { to: "/admin/categories", label: "Categories", caption: "মেনু ও বিভাগ", icon: Tags },
  { to: "/admin/products", label: "Services", caption: "সার্ভিস তালিকা", icon: PackageOpen },
  { to: "/admin/pages", label: "Pages", caption: "নীতি ও তথ্য", icon: FileText },
] as const;

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Overview",
  "/admin/banners": "Hero banners",
  "/admin/categories": "Categories",
  "/admin/products": "Services",
  "/admin/pages": "Pages",
};

function AdminLayout() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<{ userId: string; email: string | undefined } | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSession(data.user ? { userId: data.user.id, email: data.user.email } : null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setSession(s?.user ? { userId: s.user.id, email: s.user.email } : null);
      queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [queryClient]);

  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["is-admin", session?.userId],
    enabled: !!session,
    queryFn: async () => {
      if (!session) return false;
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.userId)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  if (!ready) return <Splash text="লোড হচ্ছে..." />;
  if (!session) return <LoginForm />;
  if (roleLoading) return <Splash text="অনুমতি যাচাই হচ্ছে..." />;
  if (!isAdmin) return <NoAccess />;

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    toast.success("সাইন আউট হয়েছে");
  }

  const currentTitle = PAGE_TITLES[location.pathname] ?? "Admin panel";

  const sidebar = (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-admin-shell text-admin-shell-foreground">
      <div className="flex h-16 items-center gap-3 border-b border-admin-shell-border px-5">
        <BrandMark className="size-9" />
        <div className="min-w-0">
          <p className="truncate font-admin-display text-base font-bold">Safe Service</p>
          <p className="text-[11px] text-admin-shell-muted">Admin workspace</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
        <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase text-admin-shell-muted">Manage</p>
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: "exact" in item }}
              onClick={() => setMobileNav(false)}
              className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-md px-3 py-2 text-admin-shell-muted transition-colors hover:bg-admin-shell-hover hover:text-admin-shell-foreground"
              activeProps={{ className: "bg-admin-active text-admin-accent" }}
            >
              <Icon className="size-4 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{item.label}</span>
                <span className="block truncate text-[10px] opacity-70">{item.caption}</span>
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-admin-shell-border p-3">
        <div className="mb-2 flex min-w-0 items-center gap-3 rounded-md bg-admin-shell-hover px-3 py-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-admin-active text-xs font-bold text-admin-accent">AD</span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">Administrator</p>
            <p className="truncate text-[10px] text-admin-shell-muted">{session.email ?? "Signed in"}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start text-admin-shell-muted hover:bg-admin-shell-hover hover:text-admin-shell-foreground" onClick={signOut}>
          <LogOut className="size-4" /> Sign out
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-admin-workspace font-admin-body text-admin-workspace-foreground">
      <div className="hidden lg:block">{sidebar}</div>
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close navigation" className="absolute inset-0 bg-admin-backdrop" onClick={() => setMobileNav(false)} />
          <div className="relative h-full w-64">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-admin-border bg-admin-panel/95 px-3 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="text-admin-workspace-foreground hover:bg-admin-workspace lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open navigation">
            <Menu className="size-5" />
          </Button>
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-admin-muted sm:inline">Admin panel</span>
            <span className="hidden text-admin-border sm:inline">/</span>
            <span className="truncate font-semibold">{currentTitle}</span>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 border-admin-border bg-admin-panel text-admin-workspace-foreground hover:bg-admin-workspace hover:text-admin-workspace-foreground">
            <Link to="/" target="_blank">View site <ExternalLink className="size-3.5" /></Link>
          </Button>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function Splash({ text }: { text: string }) {
  return <div className="grid min-h-screen place-items-center text-sm text-admin-muted">{text}</div>;
}

function NoAccess() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="font-admin-display text-2xl font-semibold">অ্যাক্সেস নেই</h1>
        <p className="mt-2 max-w-sm text-sm text-admin-muted">
          এই অ্যাকাউন্টটি অ্যাডমিন নয়। ডাটাবেসের user_roles টেবিলে আপনার ইউজার আইডির জন্য admin রোল যোগ করুন।
        </p>
        <Button
          variant="outline"
          onClick={() => supabase.auth.signOut()}
          className="mt-5"
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("সাইন ইন সফল");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        toast.success(data.session ? "অ্যাকাউন্ট তৈরি হয়েছে" : "ইমেইল কনফার্ম করুন, তারপর সাইন ইন করুন");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "কিছু একটা ভুল হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-admin-workspace px-4 font-admin-body">
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg border border-admin-border bg-admin-panel p-6 shadow-xl">
        <div className="mb-5 flex items-center gap-3"><BrandMark /><div><h1 className="font-admin-display text-xl font-bold">Admin panel</h1><p className="text-xs text-admin-muted">Safe Service workspace</p></div></div>
        <p className="mt-1 text-sm text-admin-muted">
          {mode === "signin" ? "সাইন ইন করে প্যানেলে ঢুকুন" : "প্রথমবারের জন্য অ্যাকাউন্ট তৈরি করুন"}
        </p>
        <div className="mt-5 space-y-3">
          <TextInput
            type="email"
            required
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextInput
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PrimaryButton type="submit" disabled={busy} className="w-full justify-center">
            {mode === "signin" ? "Sign in" : "Create account"}
          </PrimaryButton>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-3 w-full text-xs text-admin-muted"
        >
          {mode === "signin" ? "অ্যাকাউন্ট নেই? তৈরি করুন" : "আগেই অ্যাকাউন্ট আছে? সাইন ইন করুন"}
        </Button>
      </form>
    </div>
  );
}
