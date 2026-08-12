"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleChevronLeft,
  Copy,
  Database,
  Globe2,
  Grid3X3,
  Home,
  Info,
  Loader2,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { api, UserProfile } from "@/lib/api";
import type { AuthTemplate } from "@/app/hooks/useSiteConfig";
import {
  AUTH_COLOR_DEFAULTS,
  AUTH_TEMPLATE_OPTIONS,
  type AuthColorKey,
} from "@/app/(auth)/components/AuthTemplateShell";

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

interface SiteDomain {
  id: number | null;
  domain_name: string;
  is_primary: boolean;
  is_active: boolean;
}

interface SiteConfig {
  id: number | null;
  name: string;
  domain_name: string;
  domains: SiteDomain[];
  theme_id: string;
  theme: SiteTheme | null;
  logo_url?: string | null;
  settings: Record<string, unknown>;
  auth_template: AuthTemplate;
  auth_settings: Record<string, unknown>;
  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

const CONCEPT_TYPES = ["Coding", "Design", "Marketing", "Sales", "Support"];
const CONCEPT_VERSIONS = ["Newer Version(SDK)", "Older Version", "Legacy Version"];
const DEFAULT_CRM_OPTIONS = ["Lexior", "Dash Prodavetslabs", "Zettable"];
const DEFAULT_COMPANY_OPTIONS = ["Elvika Limited", "Activnite Limited"];
const AUTH_COLOR_FIELDS: { key: AuthColorKey; label: string }[] = [
  { key: "primary_color", label: "Primary Color" },
  { key: "background_color", label: "Page BG" },
  { key: "card_color", label: "Card BG" },
  { key: "text_color", label: "Text Color" },
  { key: "input_background_color", label: "Input BG" },
  { key: "button_color", label: "Button Color" },
];

const ADMIN_NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", icon: Home },
];

const ADDON_NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "#crm", label: "CRM", icon: Database },
  { href: "#companies", label: "Companies", icon: Building2 },
  { href: "/admin/sites", label: "Concepts", icon: Grid3X3 },
];

function previewUrl(domain: string) {
  if (typeof window === "undefined") return "#";
  return `${window.location.origin}/dashboard?siteDomain=${encodeURIComponent(domain)}`;
}

function stringSetting(settings: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = settings?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toISOString().replace("T", " ").slice(0, 19);
}

function uniqueOptions(values: string[]) {
  return Array.from(new Set(values.filter((value) => value.trim()))).sort((a, b) => a.localeCompare(b));
}

function ConceptField({
  label,
  value,
  onChange,
  placeholder,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-slate-500">
      {label}{required ? "*" : ""}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-normal text-slate-600 outline-none transition focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}

function ConceptSelect({
  label,
  value,
  onChange,
  options,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  required?: boolean;
}) {
  const allOptions = uniqueOptions([value, ...options]);
  return (
    <label className="block text-sm font-medium text-slate-500">
      {label}{required ? "*" : ""}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-normal text-slate-600 outline-none transition focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
      >
        {allOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function authStringSetting(settings: Record<string, unknown> | undefined, key: string) {
  const value = settings?.[key];
  return typeof value === "string" ? value.trim() : "";
}

function cleanPreviewBackground(value: string) {
  if (!value) return "";
  if (value.startsWith("/") || /^https?:\/\//i.test(value) || /^data:image\//i.test(value)) {
    return value.replace(/["\\\n\r]/g, "");
  }
  return "";
}

function previewBackgroundStyle(
  template: AuthTemplate,
  authSettings?: Record<string, unknown>
): CSSProperties {
  const colors = getPreviewColors(template, authSettings);
  const image = cleanPreviewBackground(authStringSetting(authSettings, "background_image_url"));
  if (!image) return { backgroundColor: colors.background_color };
  return {
    backgroundColor: colors.background_color,
    backgroundImage: `linear-gradient(rgba(0,0,0,0.18), rgba(0,0,0,0.18)), url("${image}")`,
    backgroundPosition: "center",
    backgroundSize: "cover",
  };
}

function getPreviewColors(template: AuthTemplate, authSettings?: Record<string, unknown>) {
  const colors = { ...AUTH_COLOR_DEFAULTS[template] };
  (Object.keys(colors) as AuthColorKey[]).forEach((key) => {
    const custom = authStringSetting(authSettings, key);
    if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(custom)) colors[key] = custom;
  });
  return colors;
}

function LoginTemplateMiniPreview({
  template,
  authSettings,
}: {
  template: AuthTemplate;
  authSettings?: Record<string, unknown>;
}) {
  const colors = getPreviewColors(template, authSettings);
  const pageStyle = previewBackgroundStyle(template, authSettings);
  const cardStyle: CSSProperties = { backgroundColor: colors.card_color };
  const primaryStyle: CSSProperties = { backgroundColor: colors.primary_color };
  const inputStyle: CSSProperties = { backgroundColor: colors.input_background_color };
  const buttonStyle: CSSProperties = { backgroundColor: colors.button_color };

  if (template === "login2") {
    return (
      <div className="relative h-28 overflow-hidden rounded-md bg-[#101124]" style={pageStyle}>
        <div className="absolute -left-4 top-4 h-14 w-14 rounded-full bg-violet-500/45 blur-xl" />
        <div className="absolute -right-3 bottom-2 h-16 w-16 rounded-full bg-cyan-300/30 blur-xl" />
        <div className="absolute inset-x-8 top-6 rounded-lg border border-white/20 bg-white/10 p-3 shadow-lg" style={cardStyle}>
          <div className="mx-auto mb-2 h-3 w-12 rounded" style={primaryStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="h-4 rounded" style={buttonStyle} />
        </div>
      </div>
    );
  }

  if (template === "login3") {
    return (
      <div className="relative h-28 overflow-hidden rounded-md bg-slate-100" style={pageStyle}>
        <div className="absolute inset-x-0 top-0 h-9" style={primaryStyle} />
        <div className="absolute inset-x-9 top-5 rounded-md border border-slate-200 bg-white p-3 shadow-md" style={cardStyle}>
          <div className="mx-auto mb-2 h-3 w-12 rounded" style={primaryStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="h-4 rounded" style={buttonStyle} />
        </div>
      </div>
    );
  }

  if (template === "login4") {
    return (
      <div className="grid h-28 overflow-hidden rounded-md bg-white md:grid-cols-2" style={pageStyle}>
        <div className="hidden p-3 md:block" style={primaryStyle}>
          <div className="h-3 w-12 rounded bg-white/70" />
          <div className="mt-8 space-y-2">
            <div className="h-2 rounded bg-white/45" />
            <div className="h-2 w-4/5 rounded bg-white/35" />
          </div>
        </div>
        <div className="p-4" style={cardStyle}>
          <div className="mb-3 h-3 w-14 rounded" style={primaryStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="h-4 rounded" style={buttonStyle} />
        </div>
      </div>
    );
  }

  if (template === "login5") {
    return (
      <div className="relative h-28 overflow-hidden rounded-md bg-white" style={pageStyle}>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#eef2ff_1px,transparent_1px),linear-gradient(180deg,#eef2ff_1px,transparent_1px)] bg-[size:18px_18px]" />
        <div className="absolute inset-x-10 top-6 rounded-md border border-slate-200 bg-white p-3 shadow-sm" style={cardStyle}>
          <div className="mx-auto mb-2 h-3 w-10 rounded" style={primaryStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="h-4 rounded" style={buttonStyle} />
        </div>
      </div>
    );
  }

  if (template === "login6") {
    return (
      <div className="relative h-28 overflow-hidden rounded-md bg-[#fbfaf7]" style={pageStyle}>
        <div className="absolute inset-x-0 top-0 h-5 border-b border-[#f1ebe4] bg-white" />
        <div className="absolute left-1/2 top-2 h-16 w-44 -translate-x-1/2 rounded-[50%] border border-[#efe4da]" />
        <div className="absolute left-1/2 top-8 h-2 w-20 -translate-x-1/2 rounded-full" style={primaryStyle} />
        <div className="absolute inset-x-9 top-12 rounded-md border border-[#eadfd7] bg-white p-3 shadow-md" style={cardStyle}>
          <div className="mx-auto mb-2 h-3 w-12 rounded" style={primaryStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="mb-2 h-3 rounded" style={inputStyle} />
          <div className="h-4 rounded" style={buttonStyle} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-5 border-t-2 border-[#d93a2e] bg-[#091631]" />
      </div>
    );
  }

  return (
    <div className="relative h-28 overflow-hidden rounded-md bg-black" style={pageStyle}>
      <div className="absolute -left-5 bottom-0 h-full w-16 skew-x-[-25deg] bg-gradient-to-t from-[#1f6f5b] to-transparent opacity-90" />
      <div className="absolute -right-5 top-3 h-full w-14 skew-x-[-25deg] bg-gradient-to-b from-[#235e51] to-transparent opacity-80" />
      <div className="absolute inset-x-9 top-5 rounded-xl border border-[#15372f] bg-[#0c271f] p-3 shadow-lg" style={cardStyle}>
        <div className="mx-auto mb-2 h-3 w-14 rounded" style={primaryStyle} />
        <div className="mb-2 h-3 rounded" style={inputStyle} />
        <div className="mb-3 h-3 rounded" style={inputStyle} />
        <div className="h-4 rounded shadow-[inset_0_0_10px_rgba(19,198,161,0.55)]" style={buttonStyle} />
      </div>
    </div>
  );
}

function LoginTemplatePicker({
  value,
  onChange,
  authSettings,
}: {
  value: AuthTemplate;
  onChange: (value: AuthTemplate) => void;
  authSettings?: Record<string, unknown>;
}) {
  return (
    <div>
      <div className="mb-3">
        <label className="block text-sm font-medium text-slate-500">
          Login Page*
          <select
            value={value}
            onChange={(event) => onChange(event.target.value as AuthTemplate)}
            className="mt-2 h-10 w-full min-w-[220px] rounded-md border border-slate-300 bg-white px-3 text-sm font-normal text-slate-600 outline-none transition focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
          >
            {AUTH_TEMPLATE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {AUTH_TEMPLATE_OPTIONS.map((option) => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              className={`rounded-md border bg-white p-2 text-left transition hover:border-[#4d70dc] hover:shadow-sm ${
                selected ? "border-[#4d70dc] ring-2 ring-blue-100" : "border-slate-200"
              }`}
            >
              <LoginTemplateMiniPreview template={option.id} authSettings={authSettings} />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-700">{option.label}</span>
                {selected && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#4d70dc]">Selected</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AuthColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const colorValue = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : "#000000";
  return (
    <label className="block text-sm font-medium text-slate-500">
      {label}
      <div className="mt-2 flex h-10 overflow-hidden rounded-md border border-slate-300 bg-white">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-12 cursor-pointer border-0 bg-transparent p-1"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 px-3 text-sm font-normal text-slate-600 outline-none"
          placeholder="#000000"
        />
      </div>
    </label>
  );
}

function LoginDesignControls({
  site,
  onColorChange,
  onBackgroundUpload,
  onBackgroundRemove,
}: {
  site: SiteConfig;
  onColorChange: (key: AuthColorKey, value: string) => void;
  onBackgroundUpload: (file: File | null) => void;
  onBackgroundRemove: () => void;
}) {
  const colors = getPreviewColors(site.auth_template, site.auth_settings);
  const backgroundImage = cleanPreviewBackground(authStringSetting(site.auth_settings, "background_image_url"));

  return (
    <div className="rounded-md border border-slate-200 bg-[#fbfcff] p-4">
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {AUTH_COLOR_FIELDS.map((field) => (
          <AuthColorInput
            key={field.key}
            label={field.label}
            value={authStringSetting(site.auth_settings, field.key) || colors[field.key]}
            onChange={(value) => onColorChange(field.key, value)}
          />
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="block text-sm font-medium text-slate-500">
          Background Upload
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(event) => {
              onBackgroundUpload(event.currentTarget.files?.[0] || null);
              event.currentTarget.value = "";
            }}
            className="mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-[#4d70dc] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white"
          />
        </label>

        <div>
          <div
            className="h-[74px] overflow-hidden rounded-md border border-slate-200 bg-slate-100"
            style={previewBackgroundStyle(site.auth_template, site.auth_settings)}
          />
          {backgroundImage && (
            <button
              type="button"
              onClick={onBackgroundRemove}
              className="mt-2 rounded-md border border-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              Remove BG
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminConceptShell({
  currentUser,
  children,
}: {
  currentUser: UserProfile | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const displayName = currentUser?.full_name || currentUser?.email || "Admin";
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";

  return (
    <div className="min-h-screen bg-[#f6f8ff] font-syne text-[#16213a]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] overflow-hidden bg-[#0b1830] text-white shadow-2xl md:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(82,101,255,0.28),transparent_30%),radial-gradient(circle_at_80%_80%,rgba(67,204,197,0.16),transparent_34%)]" />
        <div className="relative flex h-full flex-col px-6 py-7">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3c7cff] to-[#744cff] shadow-lg shadow-blue-700/30">
              <Settings className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold text-white">ADMIN</span>
          </Link>

          <nav className="mt-9 border-t border-white/10 pt-6 text-sm">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`mb-2 flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${
                    active ? "bg-white/10 text-white shadow-inner" : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            <p className="mb-4 mt-8 px-1 text-xs font-semibold uppercase text-white/45">Addons</p>
            {ADDON_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.href !== "#" && pathname.startsWith(item.href);
              const className = `mb-2 flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                active
                  ? "bg-gradient-to-r from-[#355cff] to-[#744cff] font-semibold text-white shadow-lg shadow-blue-950/25"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`;
              if (item.href.startsWith("#")) {
                return (
                  <a key={item.label} href={item.href} className={className}>
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </a>
                );
              }
              return (
                <Link key={item.label} href={item.href} className={className}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-7 flex">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
              aria-label="Collapse sidebar"
            >
              <CircleChevronLeft className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="md:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[92px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-5 backdrop-blur md:px-10">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100">
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden w-full max-w-[520px] items-center gap-3 rounded-full border border-slate-200 bg-white px-5 py-3 shadow-sm shadow-slate-200/40 md:flex">
            <Search className="h-5 w-5 text-slate-500" />
            <input
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400"
              placeholder="Search anything..."
            />
          </div>

          <div className="flex items-center gap-5">
            <button type="button" className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                3
              </span>
            </button>
            <div className="h-10 w-px bg-slate-200" />
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7370b7] text-sm font-bold text-white">
                {initials}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold text-slate-800">Admin</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" />
            </div>
          </div>
        </header>

        <main className="px-5 py-8 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

export function AdminSitesContent({
  routeEditingSiteId = null,
}: {
  routeEditingSiteId?: number | null;
} = {}) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSiteId, setSavingSiteId] = useState<number | null>(null);
  const [sites, setSites] = useState<SiteConfig[]>([]);
  const [themes, setThemes] = useState<SiteTheme[]>([]);
  const [newSiteDomain, setNewSiteDomain] = useState("");
  const [newSiteName, setNewSiteName] = useState("");
  const [newSiteThemeId, setNewSiteThemeId] = useState("professional-blue");
  const [newSiteAuthTemplate, setNewSiteAuthTemplate] = useState<AuthTemplate>("login1");
  const [newDomainBySite, setNewDomainBySite] = useState<Record<number, string>>({});
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<number | null>(routeEditingSiteId);
  const isEditRoute = routeEditingSiteId !== null;

  const themeById = useMemo(
    () => new Map(themes.map((theme) => [theme.id, theme])),
    [themes],
  );

  const activeThemes = useMemo(
    () => themes.filter((theme) => theme.is_active),
    [themes],
  );

  const filteredSites = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return sites;
    return sites.filter((site) => {
      const theme = themeById.get(site.theme_id);
      const company = stringSetting(site.settings, ["company_name", "companyName", "company"]);
      const crm = stringSetting(site.settings, ["crm", "crm_name", "crmName"]);
      return [
        String(site.id ?? ""),
        site.name,
        site.domain_name,
        site.theme_id,
        theme?.name,
        company,
        crm,
      ].some((value) => String(value || "").toLowerCase().includes(needle));
    });
  }, [search, sites, themeById]);

  const visibleSites = filteredSites.slice(0, pageSize);
  const editingSite = sites.find((site) => site.id === editingSiteId) || null;
  const crmOptions = useMemo(
    () => uniqueOptions([
      ...DEFAULT_CRM_OPTIONS,
      ...sites.map((site) => crmNameFor(site)).filter((value) => value !== "-"),
    ]),
    [sites],
  );
  const companyOptions = useMemo(
    () => uniqueOptions([
      ...DEFAULT_COMPANY_OPTIONS,
      ...sites.map((site) => companyNameFor(site)).filter((value) => value !== "-"),
    ]),
    [sites],
  );

  const refresh = async () => {
    const [siteRows, themeRows] = await Promise.all([
      api.get<SiteConfig[]>("/api/v1/sites"),
      api.get<SiteTheme[]>("/api/v1/sites/themes"),
    ]);
    setSites(siteRows);
    setThemes(themeRows);
    if (!newSiteThemeId && themeRows[0]) setNewSiteThemeId(themeRows[0].id);
  };

  useEffect(() => {
    api
      .get<UserProfile>("/api/v1/account/me")
      .then((user) => {
        if (!user.is_admin) {
          router.replace("/dashboard");
          return;
        }
        setCurrentUser(user);
        refresh().finally(() => setLoading(false));
      })
      .catch(() => router.replace("/dashboard"));
  }, [router]);

  useEffect(() => {
    if (isEditRoute) setEditingSiteId(routeEditingSiteId);
  }, [isEditRoute, routeEditingSiteId]);

  const updateSiteState = (siteId: number, patch: Partial<SiteConfig>) => {
    setSites((prev) => prev.map((site) => site.id === siteId ? { ...site, ...patch } : site));
  };

  const updateSiteSetting = (site: SiteConfig, key: string, value: string) => {
    if (!site.id) return;
    updateSiteState(site.id, {
      settings: {
        ...(site.settings || {}),
        [key]: value,
      },
    });
  };

  const updateAuthSetting = (site: SiteConfig, key: AuthColorKey | "background_image_url", value: string) => {
    if (!site.id) return;
    const nextSettings = { ...(site.auth_settings || {}) };
    if (value.trim()) {
      nextSettings[key] = value.trim();
    } else {
      delete nextSettings[key];
    }
    updateSiteState(site.id, { auth_settings: nextSettings });
  };

  const handleBackgroundUpload = (site: SiteConfig, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      alert("Background image must be 3MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) updateAuthSetting(site, "background_image_url", result);
    };
    reader.onerror = () => alert("Failed to read background image.");
    reader.readAsDataURL(file);
  };

  const primaryDomainFor = (site: SiteConfig): SiteDomain => {
    return site.domains.find((domain) => domain.is_primary)
      || site.domains[0]
      || {
        id: null,
        domain_name: site.domain_name,
        is_primary: true,
        is_active: true,
      };
  };

  const updatePrimaryDomainState = (site: SiteConfig, value: string) => {
    if (!site.id) return;
    const domains = site.domains.length
      ? site.domains.map((domain, index) => (
          domain.is_primary || index === 0
            ? { ...domain, domain_name: value, is_primary: true }
            : domain
        ))
      : [{ id: null, domain_name: value, is_primary: true, is_active: true }];
    updateSiteState(site.id, {
      domain_name: value,
      domains,
    });
  };

  const createSite = async () => {
    if (!newSiteDomain.trim()) {
      alert("Domain is required.");
      return;
    }
    setSavingSiteId(-1);
    try {
      const created = await api.post<SiteConfig>("/api/v1/sites", {
        domain: newSiteDomain,
        name: newSiteName || newSiteDomain,
        theme_id: newSiteThemeId || activeThemes[0]?.id || "professional-blue",
        auth_template: newSiteAuthTemplate,
        is_active: true,
      });
      setSites((prev) => [created, ...prev]);
      setNewSiteDomain("");
      setNewSiteName("");
      setNewSiteAuthTemplate("login1");
      setCreateOpen(false);
      router.push(`/admin/sites/${created.id}`);
    } catch (error: any) {
      alert(error?.message || "Failed to create site.");
    } finally {
      setSavingSiteId(null);
    }
  };

  const deleteSite = async (site: SiteConfig) => {
    if (!site.id || !confirm(`Delete concept "${site.name}" and its domains?`)) return;
    await api.delete(`/api/v1/sites/${site.id}`);
    setSites((prev) => prev.filter((item) => item.id !== site.id));
    if (editingSiteId === site.id) router.push("/admin/sites");
  };

  const cloneSite = async (site: SiteConfig) => {
    const domain = prompt("New domain for cloned concept:", `copy-${site.domain_name}`);
    if (!domain?.trim()) return;
    setSavingSiteId(site.id || -1);
    try {
      const cloned = await api.post<SiteConfig>("/api/v1/sites", {
        domain,
        name: `${site.name} Copy`,
        theme_id: site.theme_id,
        logo_url: site.logo_url,
        settings: site.settings || {},
        auth_template: site.auth_template,
        auth_settings: site.auth_settings || {},
        is_active: site.is_active,
      });
      setSites((prev) => [cloned, ...prev]);
      router.push(`/admin/sites/${cloned.id}`);
    } catch (error: any) {
      alert(error?.message || "Failed to clone site.");
    } finally {
      setSavingSiteId(null);
    }
  };

  const addDomain = async (site: SiteConfig) => {
    if (!site.id) return;
    const domain = (newDomainBySite[site.id] || "").trim();
    if (!domain) return;
    setSavingSiteId(site.id);
    try {
      const updated = await api.post<SiteConfig>(`/api/v1/sites/${site.id}/domains`, {
        domain_name: domain,
        is_primary: site.domains.length === 0,
        is_active: true,
      });
      setSites((prev) => prev.map((item) => item.id === site.id ? updated : item));
      setNewDomainBySite((prev) => ({ ...prev, [site.id!]: "" }));
    } catch (error: any) {
      alert(error?.message || "Failed to add domain.");
    } finally {
      setSavingSiteId(null);
    }
  };

  const saveDomain = async (site: SiteConfig, domain: SiteDomain) => {
    if (!site.id || !domain.id) return;
    setSavingSiteId(site.id);
    try {
      const updated = await api.put<SiteConfig>(`/api/v1/sites/${site.id}/domains/${domain.id}`, domain);
      setSites((prev) => prev.map((item) => item.id === site.id ? updated : item));
    } catch (error: any) {
      alert(error?.message || "Failed to save domain.");
    } finally {
      setSavingSiteId(null);
    }
  };

  const submitEditConcept = async (site: SiteConfig) => {
    if (!site.id) return;
    const primaryDomain = primaryDomainFor(site);
    if (!site.name.trim() || !primaryDomain.domain_name.trim()) {
      alert("Concept name and domain are required.");
      return;
    }
    setSavingSiteId(site.id);
    try {
      const settings = {
        ...(site.settings || {}),
        concept_type: settingValue(site, "concept_type") || CONCEPT_TYPES[0],
        concept_version: settingValue(site, "concept_version") || CONCEPT_VERSIONS[0],
        crm: settingValue(site, "crm") || crmOptions[0] || "",
        company_name: settingValue(site, "company_name") || companyOptions[0] || "",
      };
      let updated = await api.put<SiteConfig>(`/api/v1/sites/${site.id}`, {
        name: site.name,
        theme_id: site.theme_id,
        logo_url: site.logo_url,
        settings,
        auth_template: site.auth_template,
        auth_settings: site.auth_settings || {},
        is_active: site.is_active,
      });

      if (primaryDomain.id) {
        updated = await api.put<SiteConfig>(`/api/v1/sites/${site.id}/domains/${primaryDomain.id}`, {
          domain_name: primaryDomain.domain_name,
          is_primary: true,
          is_active: primaryDomain.is_active,
        });
      } else if (primaryDomain.domain_name) {
        updated = await api.post<SiteConfig>(`/api/v1/sites/${site.id}/domains`, {
          domain_name: primaryDomain.domain_name,
          is_primary: true,
          is_active: true,
        });
      }

      setSites((prev) => prev.map((item) => item.id === site.id ? updated : item));
    } catch (error: any) {
      alert(error?.message || "Failed to save concept.");
    } finally {
      setSavingSiteId(null);
    }
  };

  const deleteDomain = async (site: SiteConfig, domain: SiteDomain) => {
    if (!site.id || !domain.id || !confirm(`Remove domain "${domain.domain_name}"?`)) return;
    setSavingSiteId(site.id);
    try {
      const updated = await api.delete<SiteConfig>(`/api/v1/sites/${site.id}/domains/${domain.id}`);
      setSites((prev) => prev.map((item) => item.id === site.id ? updated : item));
    } catch (error: any) {
      alert(error?.message || "Failed to delete domain.");
    } finally {
      setSavingSiteId(null);
    }
  };

  function companyNameFor(site: SiteConfig) {
    const theme = themeById.get(site.theme_id);
    return stringSetting(site.settings, ["company_name", "companyName", "company"]) || theme?.company_name || "-";
  }

  function crmNameFor(site: SiteConfig) {
    return stringSetting(site.settings, ["crm", "crm_name", "crmName", "crm_provider"]) || "-";
  }

  const settingValue = (site: SiteConfig, key: string) => {
    const value = site.settings?.[key];
    return typeof value === "string" ? value : "";
  };

  const editingPrimaryDomain = editingSite ? primaryDomainFor(editingSite) : null;
  const activeSiteCount = sites.filter((site) => site.is_active).length;
  const inactiveSiteCount = sites.length - activeSiteCount;
  const thisMonthCount = sites.filter((site) => {
    if (!site.created_at) return false;
    const createdAt = new Date(site.created_at);
    const now = new Date();
    return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
  }).length;

  if (loading) {
    return (
      <AdminConceptShell currentUser={currentUser}>
        <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading concepts...
        </div>
      </AdminConceptShell>
    );
  }

  return (
    <AdminConceptShell currentUser={currentUser}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eeeaff] text-[#5264ff]">
            <Grid3X3 className="h-8 w-8" />
          </span>
          <div>
            <h1 className="text-3xl font-bold text-[#142036]">{editingSite ? "Concept" : "Concepts"}</h1>
            <p className="mt-2 text-sm text-slate-500">
              {editingSite ? "Update concept settings and login experience." : "Manage and organize all your concepts in one place."}
            </p>
          </div>
        </div>
        {editingSite || isEditRoute ? (
          <button
            onClick={() => router.push("/admin/sites")}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Sites
          </button>
        ) : (
          <button
            onClick={() => setCreateOpen((open) => !open)}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-[#3659ff] to-[#744cff] px-6 text-sm font-semibold text-white shadow-lg shadow-blue-700/25 transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            Create Concept
          </button>
        )}
      </div>

      {!isEditRoute && !editingSite && createOpen && (
        <div className="mb-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/60">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-[#3659ff]">Create Concept</h2>
            <button onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_220px_180px_auto]">
            <input
              value={newSiteDomain}
              onChange={(event) => setNewSiteDomain(event.target.value)}
              placeholder="example.com"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
            />
            <input
              value={newSiteName}
              onChange={(event) => setNewSiteName(event.target.value)}
              placeholder="Concept name"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
            />
            <select
              value={newSiteThemeId}
              onChange={(event) => setNewSiteThemeId(event.target.value)}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
            >
              {activeThemes.map((theme) => (
                <option key={theme.id} value={theme.id}>{theme.name}</option>
              ))}
            </select>
            <select
              value={newSiteAuthTemplate}
              onChange={(event) => setNewSiteAuthTemplate(event.target.value as AuthTemplate)}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
            >
              {AUTH_TEMPLATE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
            <button
              onClick={createSite}
              disabled={savingSiteId === -1}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3659ff] px-4 py-2 text-sm font-medium text-white hover:bg-[#2847dd] disabled:opacity-60"
            >
              {savingSiteId === -1 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Save
            </button>
          </div>
        </div>
      )}

      {isEditRoute && !editingSite && (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-xl shadow-slate-200/70">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#efedff] text-[#5264ff]">
            <Info className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-[#142036]">Concept not found</h2>
          <p className="mt-2 text-sm text-slate-500">This site may have been deleted or the route is invalid.</p>
          <button
            onClick={() => router.push("/admin/sites")}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#3659ff] to-[#744cff] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-700/25 transition hover:brightness-105"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Sites
          </button>
        </section>
      )}

      {!isEditRoute && !editingSite && (
        <>
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/70">
            <div className="flex flex-wrap items-center justify-between gap-4 px-7 py-7">
              <label className="flex items-center gap-3 text-sm text-slate-500">
                Show
                <span className="relative">
                  <select
                    value={pageSize}
                    onChange={(event) => setPageSize(Number(event.target.value))}
                    className="h-12 appearance-none rounded-xl border border-slate-200 bg-white px-5 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#5264ff] focus:ring-4 focus:ring-blue-50"
                  >
                    {[10, 25, 50, 100].map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </span>
                entries
              </label>

              <div className="flex items-center gap-3">
                <label className="flex h-12 min-w-[300px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-500 shadow-sm">
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search concept..."
                    className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  <Search className="h-5 w-5 text-slate-500" />
                </label>
                <button type="button" className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-500 shadow-sm hover:bg-slate-50">
                  <SlidersHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto px-6">
              <table className="w-full min-w-[1220px] border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr className="text-xs font-bold uppercase text-[#16213a]">
                    {["Id", "Name", "Domain", "Template", "Company Name", "CRM", "Created At", "Status", "Action"].map((heading, index, headings) => (
                      <th
                        key={heading}
                        className={`bg-[#f2f0ff] px-6 py-5 ${index === 0 ? "rounded-l-xl" : ""} ${index === headings.length - 1 ? "rounded-r-xl" : ""}`}
                      >
                        <span className="flex items-center gap-2">
                          {heading}
                          <span className="text-[11px] font-normal text-slate-300">↕</span>
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleSites.map((site) => {
                    const theme = themeById.get(site.theme_id);
                    const accent = theme?.data?.colors?.primary || "#5264ff";
                    return (
                      <tr key={site.id ?? site.domain_name} className="text-slate-600">
                        <td className="border-b border-slate-100 px-6 py-7">
                          <span className="inline-flex h-9 min-w-10 items-center justify-center rounded-lg bg-[#efedff] px-2 text-sm font-bold text-[#5264ff]">
                            {String(site.id ?? "").padStart(2, "0")}
                          </span>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="font-bold text-[#16213a]">{site.name || "-"}</div>
                          <div className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${site.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${site.is_active ? "bg-green-500" : "bg-slate-400"}`} />
                            {site.is_active ? "Active" : "Inactive"}
                          </div>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#efedff] text-[#5264ff]">
                              <Globe2 className="h-5 w-5" />
                            </span>
                            <span>{site.domain_name || "-"}</span>
                          </div>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50" style={{ color: accent }}>
                              <Grid3X3 className="h-5 w-5" />
                            </span>
                            <span className="font-medium text-slate-700">{theme?.name || site.theme_id}</span>
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
                          </div>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef1ff] text-[#5264ff]">
                              <Building2 className="h-5 w-5" />
                            </span>
                            <span>{companyNameFor(site)}</span>
                          </div>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                              <Settings className="h-5 w-5" />
                            </span>
                            <span>{crmNameFor(site)}</span>
                          </div>
                        </td>
                        <td className="whitespace-pre-line border-b border-slate-100 px-6 py-7 text-slate-500">
                          {formatDate(site.created_at).replace(" ", "\n")}
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${site.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${site.is_active ? "bg-green-500" : "bg-slate-400"}`} />
                            {site.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="border-b border-slate-100 px-6 py-7">
                          <div className="flex flex-wrap items-center gap-3">
                            <a
                              href={previewUrl(site.domain_name)}
                              target="_blank"
                              rel="noreferrer"
                              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#efedff] text-[#5264ff] transition hover:bg-[#e2ddff]"
                              title="Preview"
                            >
                              <Info className="h-4 w-4" />
                            </a>
                            <button
                              onClick={() => cloneSite(site)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#efedff] text-[#5264ff] transition hover:bg-[#e2ddff]"
                              title="Clone"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => site.id && router.push(`/admin/sites/${site.id}`)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3659ff] to-[#744cff] text-white shadow-lg shadow-blue-700/20 transition hover:brightness-105"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => deleteSite(site)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {visibleSites.length === 0 && (
                <div className="border-b border-slate-100 py-14 text-center text-sm text-slate-400">
                  No concepts found.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-7 py-7">
              <p className="text-sm text-slate-500">
                Showing 1 to {visibleSites.length} of {filteredSites.length} entries
              </p>
              <div className="flex items-center gap-3">
                {[ChevronsLeft, ChevronLeft].map((Icon, index) => (
                  <button key={index} type="button" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-400">
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
                <button type="button" className="h-10 min-w-10 rounded-lg bg-gradient-to-br from-[#3659ff] to-[#744cff] px-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20">
                  1
                </button>
                {[ChevronRight, ChevronsRight].map((Icon, index) => (
                  <button key={index} type="button" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-400">
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/60 md:grid-cols-4">
            {[
              { label: "Total Concepts", value: sites.length, helper: "All concepts created", icon: Grid3X3, box: "bg-[#efedff] text-[#5264ff]" },
              { label: "Active Concepts", value: activeSiteCount, helper: "Currently active", icon: CheckCircle2, box: "bg-green-100 text-green-600" },
              { label: "Inactive Concepts", value: inactiveSiteCount, helper: "Currently inactive", icon: CalendarDays, box: "bg-amber-100 text-amber-500" },
              { label: "This Month", value: thisMonthCount, helper: "Created this month", icon: CalendarDays, box: "bg-sky-100 text-sky-500" },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className={`flex items-center gap-5 ${index > 0 ? "md:border-l md:border-slate-200 md:pl-6" : ""}`}>
                  <span className={`flex h-16 w-16 items-center justify-center rounded-2xl ${item.box}`}>
                    <Icon className="h-8 w-8" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#16213a]">{item.label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#16213a]">{item.value}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.helper}</p>
                  </div>
                </div>
              );
            })}
          </section>
        </>
      )}

      {editingSite && editingPrimaryDomain && (
        <section className="mx-auto max-w-6xl overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
          <div className="border-b border-slate-200 bg-[#f9fbff] px-5 py-4">
            <h2 className="font-semibold text-[#4168ee]">Edit Concept</h2>
          </div>

          <div className="space-y-5 px-5 py-6">
            <div className="grid gap-x-3 gap-y-5 md:grid-cols-2">
              <ConceptField
                label="Concept Name"
                value={editingSite.name}
                onChange={(value) => updateSiteState(editingSite.id!, { name: value })}
              />
              <ConceptSelect
                label="Concept Type"
                value={settingValue(editingSite, "concept_type") || CONCEPT_TYPES[0]}
                onChange={(value) => updateSiteSetting(editingSite, "concept_type", value)}
                options={CONCEPT_TYPES}
              />

              <ConceptField
                label="Concept Api Key"
                value={settingValue(editingSite, "concept_api_key")}
                onChange={(value) => updateSiteSetting(editingSite, "concept_api_key", value)}
              />
              <ConceptSelect
                label="Concept Version"
                value={settingValue(editingSite, "concept_version") || CONCEPT_VERSIONS[0]}
                onChange={(value) => updateSiteSetting(editingSite, "concept_version", value)}
                options={CONCEPT_VERSIONS}
              />

              <div className="md:col-span-2">
                <LoginTemplatePicker
                  value={editingSite.auth_template}
                  onChange={(value) => updateSiteState(editingSite.id!, { auth_template: value })}
                  authSettings={editingSite.auth_settings}
                />
              </div>

              <div className="md:col-span-2">
                <LoginDesignControls
                  site={editingSite}
                  onColorChange={(key, value) => updateAuthSetting(editingSite, key, value)}
                  onBackgroundUpload={(file) => handleBackgroundUpload(editingSite, file)}
                  onBackgroundRemove={() => updateAuthSetting(editingSite, "background_image_url", "")}
                />
              </div>

              <div className="md:col-span-2">
                <ConceptField
                  label="Chat Queue Id(Olark)"
                  value={settingValue(editingSite, "chat_queue_id")}
                  onChange={(value) => updateSiteSetting(editingSite, "chat_queue_id", value)}
                />
              </div>

              <ConceptSelect
                label="Template Name"
                value={editingSite.theme_id}
                onChange={(value) => updateSiteState(editingSite.id!, { theme_id: value })}
                options={themes.map((theme) => theme.id)}
              />
              <ConceptField
                label="Product Id"
                value={settingValue(editingSite, "product_id")}
                onChange={(value) => updateSiteSetting(editingSite, "product_id", value)}
              />

              <ConceptSelect
                label="Select Crm"
                value={settingValue(editingSite, "crm") || crmOptions[0] || ""}
                onChange={(value) => updateSiteSetting(editingSite, "crm", value)}
                options={crmOptions}
              />
              <ConceptSelect
                label="Select Company"
                value={settingValue(editingSite, "company_name") || companyOptions[0] || ""}
                onChange={(value) => updateSiteSetting(editingSite, "company_name", value)}
                options={companyOptions}
              />

              <ConceptField
                label="Service Id"
                value={settingValue(editingSite, "service_id")}
                onChange={(value) => updateSiteSetting(editingSite, "service_id", value)}
              />
              <ConceptField
                label="Domain"
                value={editingPrimaryDomain.domain_name}
                onChange={(value) => updatePrimaryDomainState(editingSite, value)}
              />

              <ConceptField
                label="Captcha Site Key"
                value={settingValue(editingSite, "captcha_site_key")}
                onChange={(value) => updateSiteSetting(editingSite, "captcha_site_key", value)}
                required={false}
              />
              <ConceptField
                label="Captcha Secret Key"
                value={settingValue(editingSite, "captcha_secret_key")}
                onChange={(value) => updateSiteSetting(editingSite, "captcha_secret_key", value)}
                required={false}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => submitEditConcept(editingSite)}
                disabled={savingSiteId === editingSite.id}
                className="inline-flex h-10 items-center justify-center rounded-md bg-[#4d70dc] px-4 text-sm font-medium text-white transition hover:bg-[#4565c8] disabled:opacity-60"
              >
                {savingSiteId === editingSite.id ? "Submitting..." : "Submit"}
              </button>
              <button
                onClick={() => updateSiteState(editingSite.id!, { is_active: !editingSite.is_active })}
                className={`h-10 rounded-md border px-4 text-sm font-medium ${editingSite.is_active ? "border-green-200 bg-green-50 text-green-700" : "border-slate-200 bg-slate-100 text-slate-500"}`}
              >
                {editingSite.is_active ? "Active" : "Inactive"}
              </button>
              <button onClick={() => router.push("/admin/sites")} className="h-10 rounded-md border border-slate-300 px-4 text-sm text-slate-500 hover:bg-slate-50">
                Back to Sites
              </button>
            </div>

            <details className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-slate-600">Manage additional domains</summary>
              <div className="mt-3 space-y-2">
                {editingSite.domains.map((domain) => (
                  <div key={domain.id ?? domain.domain_name} className="grid gap-2 rounded-md border border-slate-200 bg-white p-3 md:grid-cols-[1fr_auto_auto_auto]">
                    <input
                      value={domain.domain_name}
                      onChange={(event) => updateSiteState(editingSite.id!, {
                        domains: editingSite.domains.map((item) => item.id === domain.id ? { ...item, domain_name: event.target.value } : item),
                      })}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
                    />
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <input
                        type="checkbox"
                        checked={domain.is_primary}
                        onChange={(event) => updateSiteState(editingSite.id!, {
                          domains: editingSite.domains.map((item) => item.id === domain.id ? { ...item, is_primary: event.target.checked } : { ...item, is_primary: event.target.checked ? false : item.is_primary }),
                        })}
                      />
                      Primary
                    </label>
                    <button
                      onClick={() => updateSiteState(editingSite.id!, {
                        domains: editingSite.domains.map((item) => item.id === domain.id ? { ...item, is_active: !item.is_active } : item),
                      })}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold ${domain.is_active ? "border-green-200 bg-green-50 text-green-700" : "border-slate-200 bg-slate-100 text-slate-500"}`}
                    >
                      {domain.is_active ? "Enabled" : "Disabled"}
                    </button>
                    <div className="flex gap-1">
                      <button onClick={() => saveDomain(editingSite, domain)} className="rounded-md bg-[#4d70dc] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4565c8]">
                        Save
                      </button>
                      <button onClick={() => deleteDomain(editingSite, domain)} className="rounded-md border border-red-100 p-2 text-red-600 hover:bg-red-50" title="Delete domain">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2">
                  <input
                    value={newDomainBySite[editingSite.id!] || ""}
                    onChange={(event) => setNewDomainBySite((prev) => ({ ...prev, [editingSite.id!]: event.target.value }))}
                    placeholder="another-domain.com"
                    className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4d70dc] focus:ring-2 focus:ring-blue-100"
                  />
                  <button onClick={() => addDomain(editingSite)} className="inline-flex items-center gap-1.5 rounded-md border border-[#4d70dc] px-3 py-2 text-xs font-semibold text-[#4d70dc] hover:bg-blue-50">
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </details>
          </div>
        </section>
      )}
    </AdminConceptShell>
  );
}

export default function AdminSitesPage() {
  return <AdminSitesContent />;
}
