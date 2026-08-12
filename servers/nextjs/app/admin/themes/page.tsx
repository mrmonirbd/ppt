"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Palette, Plus, Save } from "lucide-react";
import { api, UserProfile } from "@/lib/api";

interface SiteTheme {
  id: string;
  name: string;
  description: string;
  source: string;
  data: any;
  logo_url?: string | null;
  company_name?: string | null;
  is_active: boolean;
}

const buildThemeData = (primary: string, background: string, card: string, text: string, fontName: string) => ({
  colors: {
    primary,
    background,
    card,
    stroke: "#d1d5db",
    primary_text: background,
    background_text: text,
    graph_0: primary,
    graph_1: "#2563eb",
    graph_2: "#16a34a",
    graph_3: "#f97316",
    graph_4: "#9333ea",
    graph_5: "#0891b2",
    graph_6: "#dc2626",
    graph_7: "#64748b",
    graph_8: "#111827",
    graph_9: "#facc15",
  },
  fonts: {
    textFont: {
      name: fontName,
      url: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@100..900&display=swap`,
    },
  },
});

export default function AdminThemesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [themes, setThemes] = useState<SiteTheme[]>([]);
  const [savingThemeId, setSavingThemeId] = useState<string | null>(null);
  const [themeForm, setThemeForm] = useState({
    name: "",
    description: "",
    primary: "#2563eb",
    background: "#ffffff",
    card: "#dbeafe",
    text: "#0f172a",
    fontName: "Inter",
  });

  const refresh = async () => {
    const rows = await api.get<SiteTheme[]>("/api/v1/sites/themes");
    setThemes(rows);
  };

  useEffect(() => {
    api
      .get<UserProfile>("/api/v1/account/me")
      .then((user) => {
        if (!user.is_admin) {
          router.replace("/dashboard");
          return;
        }
        refresh().finally(() => setLoading(false));
      })
      .catch(() => router.replace("/dashboard"));
  }, [router]);

  const saveTheme = async (theme: SiteTheme, patch: Partial<SiteTheme>) => {
    setSavingThemeId(theme.id);
    try {
      const updated = await api.put<SiteTheme>(`/api/v1/sites/themes/${theme.id}`, {
        id: theme.id,
        name: patch.name ?? theme.name,
        description: patch.description ?? theme.description,
        source: patch.source ?? theme.source,
        data: patch.data ?? theme.data,
        logo_url: patch.logo_url ?? theme.logo_url,
        company_name: patch.company_name ?? theme.company_name,
        is_active: patch.is_active ?? theme.is_active,
      });
      setThemes((prev) => prev.map((item) => item.id === theme.id ? updated : item));
    } catch (error: any) {
      alert(error?.message || "Failed to save theme.");
    } finally {
      setSavingThemeId(null);
    }
  };

  const createTheme = async () => {
    if (!themeForm.name.trim()) {
      alert("Theme name is required.");
      return;
    }
    setSavingThemeId("new");
    try {
      const created = await api.post<SiteTheme>("/api/v1/sites/themes", {
        name: themeForm.name.trim(),
        description: themeForm.description.trim(),
        source: "site",
        data: buildThemeData(
          themeForm.primary,
          themeForm.background,
          themeForm.card,
          themeForm.text,
          themeForm.fontName || "Inter",
        ),
        is_active: true,
      });
      setThemes((prev) => [...prev, created]);
      setThemeForm({
        name: "",
        description: "",
        primary: "#2563eb",
        background: "#ffffff",
        card: "#dbeafe",
        text: "#0f172a",
        fontName: "Inter",
      });
    } catch (error: any) {
      alert(error?.message || "Failed to create theme.");
    } finally {
      setSavingThemeId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading themes...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <header className="flex h-[70px] items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/admin/sites" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800">
            <ArrowLeft className="h-4 w-4" />
            Concepts
          </Link>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Theme Management</h1>
            <p className="text-xs text-slate-500">Create and activate PPT themes for multisite domains.</p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[420px_1fr]">
        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-5 w-5 text-[#4d70dc]" />
            <h2 className="font-semibold text-[#4168ee]">Create Theme</h2>
          </div>
          <div className="space-y-3">
            <input value={themeForm.name} onChange={(event) => setThemeForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Corporate Theme" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100" />
            <textarea value={themeForm.description} onChange={(event) => setThemeForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="Theme description" rows={2} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100" />
            <div className="grid grid-cols-2 gap-3">
              {(["primary", "background", "card", "text"] as const).map((key) => (
                <label key={key} className="text-xs font-semibold capitalize text-slate-500">
                  {key}
                  <input type="color" value={themeForm[key]} onChange={(event) => setThemeForm((prev) => ({ ...prev, [key]: event.target.value }))} className="mt-1 h-10 w-full rounded border border-slate-200 bg-white p-1" />
                </label>
              ))}
            </div>
            <input value={themeForm.fontName} onChange={(event) => setThemeForm((prev) => ({ ...prev, fontName: event.target.value }))} placeholder="Inter" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100" />
            <button onClick={createTheme} disabled={savingThemeId === "new"} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#4d70dc] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4565c8] disabled:opacity-60">
              {savingThemeId === "new" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Theme
            </button>
          </div>
        </section>

        <section className="rounded-md border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-[#f9fbff] px-5 py-4">
            <h2 className="font-semibold text-[#4168ee]">Available Themes</h2>
          </div>
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {themes.map((theme) => {
              const colors = theme.data?.colors || {};
              return (
                <div key={theme.id} className="rounded-md border border-slate-200 p-4">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{theme.name}</p>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">{theme.source}</p>
                    </div>
                    <button
                      onClick={() => saveTheme(theme, { is_active: !theme.is_active })}
                      disabled={savingThemeId === theme.id}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${theme.is_active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}
                    >
                      {savingThemeId === theme.id ? "Saving..." : theme.is_active ? "Active" : "Inactive"}
                    </button>
                  </div>
                  <p className="mb-3 line-clamp-2 text-xs text-slate-500">{theme.description || "No description"}</p>
                  <div className="flex gap-1">
                    {["primary", "background", "card", "background_text"].map((key) => (
                      <span key={key} className="h-6 w-8 rounded border border-slate-200" style={{ backgroundColor: colors[key] || "#fff" }} />
                    ))}
                  </div>
                  <button
                    onClick={() => saveTheme(theme, theme)}
                    className="mt-4 inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
