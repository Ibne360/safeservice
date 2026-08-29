import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PrimaryButton, TextInput } from "@/components/admin/ui";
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
  { to: "/admin", label: "Site settings", exact: true },
  { to: "/admin/banners", label: "Hero banners" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/products", label: "Services" },
  { to: "/admin/pages", label: "Pages" },
] as const;

function AdminLayout() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<{ userId: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSession(data.user ? { userId: data.user.id } : null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setSession(s?.user ? { userId: s.user.id } : null);
      queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [queryClient]);

  const { data: isAdmin, isLoading: roleLoading } = useQuery({
    queryKey: ["is-admin", session?.userId],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session!.userId)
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

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-sidebar p-4 md:block">
        <Link to="/" className="mb-6 block font-display text-lg font-semibold">
          Safe Service
        </Link>
        <nav className="space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: "exact" in item }}
              className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={async () => {
            await queryClient.cancelQueries();
            queryClient.clear();
            await supabase.auth.signOut();
            toast.success("সাইন আউট হয়েছে");
          }}
          className="mt-8 w-full rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          Sign out
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex gap-1 overflow-x-auto border-b border-border p-2 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: "exact" in item }}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="mx-auto max-w-4xl p-4 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function Splash({ text }: { text: string }) {
  return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">{text}</div>;
}

function NoAccess() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-2xl font-semibold">অ্যাক্সেস নেই</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          এই অ্যাকাউন্টটি অ্যাডমিন নয়। ডাটাবেসের user_roles টেবিলে আপনার ইউজার আইডির জন্য admin রোল যোগ করুন।
        </p>
        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-5 rounded-lg border border-border px-4 py-2 text-sm"
        >
          Sign out
        </button>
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
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-card p-6">
        <h1 className="font-display text-xl font-semibold">Admin panel</h1>
        <p className="mt-1 text-sm text-muted-foreground">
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
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-4 w-full text-xs text-muted-foreground hover:text-foreground"
        >
          {mode === "signin" ? "অ্যাকাউন্ট নেই? তৈরি করুন" : "আগেই অ্যাকাউন্ট আছে? সাইন ইন করুন"}
        </button>
      </form>
    </div>
  );
}
