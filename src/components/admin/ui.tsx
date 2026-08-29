import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { uploadImageToR2 } from "@/lib/r2-upload.functions";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-admin-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] leading-relaxed text-admin-muted">{hint}</span>}
    </label>
  );
}

const base =
  "h-10 w-full rounded-md border border-admin-border bg-admin-panel px-3 text-sm text-admin-workspace-foreground outline-none transition-colors placeholder:text-admin-muted/70 focus:border-admin-accent focus:ring-2 focus:ring-admin-accent/25";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${base} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={`${base} h-auto min-h-24 resize-y py-2 ${props.className ?? ""}`} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${base} ${props.className ?? ""}`} />;
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className="inline-flex items-center gap-2 text-sm font-medium text-admin-workspace-foreground"
    >
      <span
        className={`relative inline-block h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-admin-accent" : "bg-admin-border"
        }`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-admin-panel shadow transition-all ${
            checked ? "left-4.5" : "left-0.5"
          }`}
        />
      </span>
      {label}
    </button>
  );
}

export function AdminCard({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-admin-border bg-admin-panel text-admin-workspace-foreground shadow-sm">
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-border px-4 py-3 sm:px-5">
          {title && <h2 className="min-w-0 truncate font-admin-display text-base font-semibold">{title}</h2>}
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </header>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

const btnBase =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

export function PrimaryButton({ className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`${btnBase} bg-admin-shell text-admin-shell-foreground hover:bg-admin-shell/90 ${className}`}
    />
  );
}

export function GhostButton({ className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={`${btnBase} border border-admin-border bg-admin-panel text-admin-workspace-foreground hover:bg-admin-workspace ${className}`}
    />
  );
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const uploadImage = useServerFn(uploadImageToR2);

  async function upload(file: File) {
    const formData = new FormData();
    formData.set("file", file);
    formData.set("folder", "images");
    setUploading(true);
    try {
      const result = await uploadImage({ data: formData });
      onChange(result.url);
      toast.success("R2-তে image upload হয়েছে");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload ব্যর্থ হয়েছে");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Field label={label} hint={hint ?? "Cloudflare R2-তে upload করুন অথবা public URL দিন।"}>
      <div className="flex items-center gap-2">
        <TextInput
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://cdn.example.com/image.jpg"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        <GhostButton disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          <span className="hidden sm:inline">{uploading ? "Uploading..." : "Upload"}</span>
        </GhostButton>
        {value && (
          <img
            src={value}
            alt="Uploaded preview"
            className="size-10 shrink-0 rounded-md border border-admin-border object-cover"
          />
        )}
      </div>
    </Field>
  );
}

export function PageHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="font-admin-display text-2xl font-bold text-admin-workspace-foreground">{title}</h1>
      {description && <p className="mt-1 text-sm text-admin-muted">{description}</p>}
    </div>
  );
}

export function AdminTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
              active
                ? "border-admin-shell bg-admin-shell text-admin-shell-foreground"
                : "border-admin-border bg-admin-panel text-admin-workspace-foreground hover:bg-admin-workspace"
            }`}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active ? "bg-admin-shell-foreground/15" : "bg-admin-workspace text-admin-muted"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ListRow({
  title,
  meta,
  active,
  onSelect,
  onDelete,
}: {
  title: string;
  meta?: string;
  active: boolean;
  onSelect: () => void;
  onDelete?: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-2 border-b border-admin-border px-3 py-2 last:border-b-0 ${
        active ? "bg-admin-workspace" : ""
      }`}
    >
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-semibold text-admin-workspace-foreground">{title}</span>
        {meta && <span className="mt-0.5 block truncate text-[11px] text-admin-muted">{meta}</span>}
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete"
          className="shrink-0 rounded-md p-1.5 text-admin-muted transition-colors hover:bg-admin-workspace hover:text-admin-workspace-foreground"
        >
          <Trash2 className="size-4" />
        </button>
      )}
    </div>
  );
}
