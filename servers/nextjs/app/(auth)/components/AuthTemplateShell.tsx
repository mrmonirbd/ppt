import type { CSSProperties, ReactNode } from "react";
import type { AuthTemplate, SiteConfig } from "@/app/hooks/useSiteConfig";

export type AuthColorKey =
  | "primary_color"
  | "background_color"
  | "card_color"
  | "text_color"
  | "input_background_color"
  | "button_color";

export type AuthVisualSettings = Partial<Record<AuthColorKey, string>> & {
  background_image_url?: string;
};

type LoginVariant = {
  page: string;
  stage?: ReactNode;
  card: string;
  brand: string;
  brandMark: string;
  title: string;
  subtitle: string;
  input: string;
  link: string;
  button: string;
  error: string;
};

export type AuthVisuals = {
  variant: LoginVariant;
  colors: Record<AuthColorKey, string>;
  pageStyle: CSSProperties;
  cardStyle: CSSProperties;
  brandStyle: CSSProperties;
  brandMarkStyle: CSSProperties;
  titleStyle: CSSProperties;
  subtitleStyle: CSSProperties;
  inputStyle: CSSProperties;
  linkStyle: CSSProperties;
  buttonStyle: CSSProperties;
};

export const AUTH_TEMPLATE_OPTIONS: { id: AuthTemplate; label: string }[] = [
  { id: "login1", label: "Login 1" },
  { id: "login2", label: "Login 2" },
  { id: "login3", label: "Login 3" },
  { id: "login4", label: "Login 4" },
  { id: "login5", label: "Login 5" },
];

export const AUTH_COLOR_DEFAULTS: Record<AuthTemplate, Record<AuthColorKey, string>> = {
  login1: {
    primary_color: "#13c6a1",
    background_color: "#000000",
    card_color: "#0c271f",
    text_color: "#e2e8f0",
    input_background_color: "#fffac2",
    button_color: "#000000",
  },
  login2: {
    primary_color: "#8b5cf6",
    background_color: "#0f1020",
    card_color: "#24243a",
    text_color: "#e2e8f0",
    input_background_color: "#25263a",
    button_color: "#8b5cf6",
  },
  login3: {
    primary_color: "#2563eb",
    background_color: "#f1f5f9",
    card_color: "#ffffff",
    text_color: "#0f172a",
    input_background_color: "#ffffff",
    button_color: "#2563eb",
  },
  login4: {
    primary_color: "#4d70dc",
    background_color: "#ffffff",
    card_color: "#ffffff",
    text_color: "#0f172a",
    input_background_color: "#ffffff",
    button_color: "#4d70dc",
  },
  login5: {
    primary_color: "#0f172a",
    background_color: "#ffffff",
    card_color: "#ffffff",
    text_color: "#0f172a",
    input_background_color: "#f8fafc",
    button_color: "#0f172a",
  },
};

const LOGIN_VARIANTS: Record<AuthTemplate, LoginVariant> = {
  login1: {
    page: "fixed inset-0 z-50 flex min-h-dvh items-center justify-center overflow-hidden bg-black px-4 py-8 font-syne text-white",
    stage: (
      <>
        <div className="pointer-events-none absolute -left-20 bottom-0 h-[88vh] w-[34vw] min-w-[280px] skew-x-[-28deg] bg-gradient-to-t from-[#1f6f5b] via-[#0d2c25] to-transparent opacity-70" />
        <div className="pointer-events-none absolute -right-24 top-28 h-[78vh] w-[28vw] min-w-[230px] skew-x-[-28deg] bg-gradient-to-b from-[#235e51] via-[#071815] to-transparent opacity-80" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#08231d]/30 to-transparent" />
      </>
    ),
    card: "relative w-full max-w-[500px] rounded-[22px] border border-[#15372f] bg-[#0c271f]/92 px-10 py-10 shadow-[0_25px_80px_rgba(0,0,0,0.5)] backdrop-blur",
    brand: "text-[#13c6a1]",
    brandMark: "bg-[#10d5a7] text-black",
    title: "text-[#10b99b]",
    subtitle: "text-slate-300",
    input: "border-[#fff6b8] bg-[#fffac2] text-slate-950 placeholder-slate-600 focus:border-[#13c6a1] focus:ring-[#13c6a1]/20",
    link: "text-slate-300 hover:text-[#13c6a1]",
    button: "bg-black text-white shadow-[inset_0_0_18px_rgba(19,198,161,0.55)] hover:bg-[#06110f]",
    error: "border-red-400/30 bg-red-500/10 text-red-100",
  },
  login2: {
    page: "fixed inset-0 z-50 flex min-h-dvh items-center justify-center overflow-hidden bg-[#0f1020] px-4 py-8 font-syne text-white",
    stage: (
      <>
        <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
      </>
    ),
    card: "relative w-full max-w-[460px] rounded-2xl border border-white/10 bg-white/10 px-8 py-9 shadow-[0_28px_90px_rgba(0,0,0,0.38)] backdrop-blur-xl",
    brand: "text-white",
    brandMark: "bg-violet-500 text-white",
    title: "text-white",
    subtitle: "text-slate-300",
    input: "border-white/20 bg-white/10 text-white placeholder-slate-400 focus:border-violet-300 focus:ring-violet-300/20",
    link: "text-violet-200 hover:text-white",
    button: "bg-violet-500 text-white hover:bg-violet-400",
    error: "border-red-400/30 bg-red-500/10 text-red-100",
  },
  login3: {
    page: "fixed inset-0 z-50 flex min-h-dvh items-center justify-center overflow-hidden bg-slate-100 px-4 py-8 font-syne text-slate-900",
    stage: <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />,
    card: "relative w-full max-w-[440px] rounded-md border border-slate-200 bg-white px-8 py-8 shadow-xl shadow-slate-300/50",
    brand: "text-blue-600",
    brandMark: "bg-blue-600 text-white",
    title: "text-slate-900",
    subtitle: "text-slate-500",
    input: "border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-blue-400 focus:ring-blue-100",
    link: "text-blue-600 hover:text-blue-500",
    button: "bg-blue-600 text-white hover:bg-blue-500",
    error: "border-red-200 bg-red-50 text-red-700",
  },
  login4: {
    page: "fixed inset-0 z-50 grid min-h-dvh overflow-hidden bg-white font-syne text-slate-900 lg:grid-cols-2",
    stage: (
      <div className="hidden bg-gradient-to-br from-[#4d70dc] via-[#448fc5] to-[#27c592] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="text-lg font-bold">ADMIN</div>
        <div>
          <p className="max-w-md text-5xl font-semibold leading-tight">Build every site from one dashboard.</p>
          <p className="mt-5 max-w-sm text-sm text-white/75">Domain, theme, and login experience stay under admin control.</p>
        </div>
      </div>
    ),
    card: "relative mx-auto flex w-full max-w-[440px] flex-col justify-center px-6 py-10 lg:px-0",
    brand: "text-[#4d70dc]",
    brandMark: "bg-[#4d70dc] text-white",
    title: "text-slate-900",
    subtitle: "text-slate-500",
    input: "border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-[#4d70dc] focus:ring-blue-100",
    link: "text-[#4d70dc] hover:text-[#4565c8]",
    button: "bg-[#4d70dc] text-white hover:bg-[#4565c8]",
    error: "border-red-200 bg-red-50 text-red-700",
  },
  login5: {
    page: "fixed inset-0 z-50 flex min-h-dvh items-center justify-center bg-white px-4 py-8 font-syne text-slate-900",
    stage: <div className="absolute inset-0 bg-[linear-gradient(90deg,#eef2ff_1px,transparent_1px),linear-gradient(180deg,#eef2ff_1px,transparent_1px)] bg-[size:42px_42px]" />,
    card: "relative w-full max-w-[400px] rounded-md border border-slate-200 bg-white px-7 py-8 shadow-sm",
    brand: "text-slate-900",
    brandMark: "bg-slate-900 text-white",
    title: "text-slate-950",
    subtitle: "text-slate-500",
    input: "border-slate-200 bg-slate-50 text-slate-950 placeholder-slate-400 focus:border-slate-400 focus:ring-slate-100",
    link: "text-slate-700 hover:text-slate-950",
    button: "bg-slate-950 text-white hover:bg-slate-800",
    error: "border-red-200 bg-red-50 text-red-700",
  },
};

export function normalizeAuthTemplate(value?: string | null): AuthTemplate {
  return AUTH_TEMPLATE_OPTIONS.some((option) => option.id === value) ? (value as AuthTemplate) : "login1";
}

function stringSetting(settings: Record<string, unknown> | undefined, key: string) {
  const value = settings?.[key];
  return typeof value === "string" ? value.trim() : "";
}

function cleanColor(value: string) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : "";
}

function cleanBackgroundImage(value: string) {
  if (!value) return "";
  if (
    value.startsWith("/") ||
    /^https?:\/\//i.test(value) ||
    /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value)
  ) {
    return value.replace(/["\\\n\r]/g, "");
  }
  return "";
}

export function getEffectiveAuthColors(
  template: AuthTemplate,
  settings: Record<string, unknown> | undefined
) {
  const colors = { ...AUTH_COLOR_DEFAULTS[template] };
  (Object.keys(colors) as AuthColorKey[]).forEach((key) => {
    const custom = cleanColor(stringSetting(settings, key));
    if (custom) colors[key] = custom;
  });
  return colors;
}

export function getAuthVisuals(site: Pick<SiteConfig, "auth_template" | "auth_settings"> | null): AuthVisuals {
  const template = normalizeAuthTemplate(site?.auth_template);
  const variant = LOGIN_VARIANTS[template];
  const colors = getEffectiveAuthColors(template, site?.auth_settings);
  const backgroundImage = cleanBackgroundImage(stringSetting(site?.auth_settings, "background_image_url"));
  const pageStyle: CSSProperties = {
    backgroundColor: colors.background_color,
  };

  if (backgroundImage) {
    pageStyle.backgroundImage = `linear-gradient(rgba(0,0,0,0.22), rgba(0,0,0,0.22)), url("${backgroundImage}")`;
    pageStyle.backgroundPosition = "center";
    pageStyle.backgroundSize = "cover";
  }

  return {
    variant,
    colors,
    pageStyle,
    cardStyle: {
      backgroundColor: colors.card_color,
      color: colors.text_color,
    },
    brandStyle: { color: colors.primary_color },
    brandMarkStyle: {
      backgroundColor: colors.primary_color,
      color: colors.card_color,
    },
    titleStyle: { color: colors.primary_color },
    subtitleStyle: { color: colors.text_color },
    inputStyle: {
      backgroundColor: colors.input_background_color,
      borderColor: colors.primary_color,
    },
    linkStyle: { color: colors.primary_color },
    buttonStyle: {
      backgroundColor: colors.button_color,
    },
  };
}

export function authSiteName(site: Pick<SiteConfig, "name" | "domain_name"> | null) {
  return site?.name && site.name !== site.domain_name ? site.name : "Pagenu";
}

function Brand({ siteName, visuals }: { siteName: string; visuals: AuthVisuals }) {
  return (
    <div className="mb-8 flex items-center justify-center gap-2">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-md text-lg font-black ${visuals.variant.brandMark}`}
        style={visuals.brandMarkStyle}
      >
        {siteName.charAt(0).toUpperCase()}
      </span>
      <span className={`text-xl font-bold ${visuals.variant.brand}`} style={visuals.brandStyle}>
        {siteName}
      </span>
    </div>
  );
}

export function AuthTemplateFrame({
  site,
  domain,
  isMissing,
  title,
  subtitle,
  children,
}: {
  site: SiteConfig | null;
  domain: string;
  isMissing: boolean;
  title: string;
  subtitle: string;
  children: (visuals: AuthVisuals) => ReactNode;
}) {
  const visuals = getAuthVisuals(site);

  return (
    <div className={visuals.variant.page} style={visuals.pageStyle}>
      {visuals.variant.stage}
      <div className={visuals.variant.card} style={visuals.cardStyle}>
        {isMissing ? (
          <div className="text-center">
            <h1 className={`mb-2 text-2xl font-bold ${visuals.variant.title}`} style={visuals.titleStyle}>
              Site not found
            </h1>
            <p className={`${visuals.variant.subtitle} text-sm`} style={visuals.subtitleStyle}>
              {domain || "This domain"} is not configured or is inactive.
            </p>
          </div>
        ) : (
          <>
            <Brand siteName={authSiteName(site)} visuals={visuals} />
            <div className="mb-8 text-center">
              <h1 className={`mb-3 text-3xl font-bold ${visuals.variant.title}`} style={visuals.titleStyle}>
                {title}
              </h1>
              <p className={`${visuals.variant.subtitle} text-sm`} style={visuals.subtitleStyle}>
                {subtitle}
              </p>
            </div>
            {children(visuals)}
          </>
        )}
      </div>
    </div>
  );
}
