import { Download, MessageSquareText, Presentation, Sparkles } from "lucide-react";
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

type TemplateSlot = ReactNode | ((siteName: string) => ReactNode);

type LoginVariant = {
  page: string;
  stage?: TemplateSlot;
  footer?: TemplateSlot;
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
  errorStyle: CSSProperties;
};

export const AUTH_TEMPLATE_OPTIONS: { id: AuthTemplate; label: string }[] = [
  { id: "login1", label: "Login 1" },
  { id: "login2", label: "Login 2" },
  { id: "login3", label: "Login 3" },
  { id: "login4", label: "Login 4" },
  { id: "login5", label: "Login 5" },
  { id: "login6", label: "Login 6" },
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
  login6: {
    primary_color: "#d93a2e",
    background_color: "#fbfaf7",
    card_color: "#ffffff",
    text_color: "#111111",
    input_background_color: "#f3f6fb",
    button_color: "#d93a2e",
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
  login6: {
    page: "fixed inset-0 z-50 min-h-dvh overflow-y-auto overflow-x-hidden bg-[#fbfaf7] font-syne text-[#111111]",
    stage: (siteName) => (
      <>
        <header className="relative z-20 border-b border-[#f1ebe4] bg-white/95">
          <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d93a2e] text-white shadow-[0_10px_24px_rgba(217,58,46,0.25)]">
                <Presentation className="h-4 w-4" />
              </span>
              <span className="max-w-[58vw] truncate text-lg font-black text-[#111111] sm:max-w-[34vw]">{siteName}</span>
            </div>
            <nav className="hidden items-center gap-8 text-sm font-bold text-slate-500 md:flex">
              <a href="/" className="transition hover:text-[#d93a2e]">Home</a>
              <a href="/about" className="transition hover:text-[#d93a2e]">About</a>
              <a href="/get-started" className="transition hover:text-[#d93a2e]">Pricing</a>
              <a href="/contact" className="text-[#d93a2e]">Contact</a>
            </nav>
            <span className="hidden h-11 items-center rounded-lg bg-[#d93a2e] px-5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(217,58,46,0.22)] sm:inline-flex">
              Member Login
            </span>
          </div>
        </header>

        <section className="relative z-10 mx-auto max-w-6xl px-5 pb-8 pt-14 text-center sm:pt-16">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[370px] w-[72rem] -translate-x-1/2 rounded-[50%] border border-[#efe4da]" />
          <div className="pointer-events-none absolute bottom-0 right-[-18vw] top-0 w-[46vw] bg-[linear-gradient(90deg,transparent_0%,rgba(217,58,46,0.10)_100%)]" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-[#ffd7cf] bg-white px-4 py-2 text-xs font-black text-[#d93a2e]">
              Login 6
            </span>
            <h2 className="mx-auto mt-5 max-w-4xl text-4xl font-black leading-[0.98] text-[#101010] sm:text-5xl md:text-6xl">
              Let's create better <span className="block text-[#d93a2e]">presentations together</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#7d7872] sm:text-base">
              Sign in to continue building polished slides, managing ideas, and exporting editable decks.
            </p>
            <div className="mx-auto mt-8 hidden max-w-xl items-center justify-center gap-3 rounded-lg border border-[#eadfd7] bg-white px-4 py-3 shadow-[0_18px_50px_rgba(17,17,17,0.08)] md:flex">
              {[
                { label: "Describe your idea", icon: MessageSquareText },
                { label: "AI builds the slides", icon: Sparkles },
                { label: "Export editable PPTX", icon: Download },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff1ee] text-[#d93a2e]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-[#625f5a]">{item.label}</span>
                    {index < 2 && <span className="text-[#ff8b7f]">-&gt;</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </>
    ),
    footer: (siteName) => (
      <footer className="relative z-0 mt-4 border-t-4 border-[#d93a2e] bg-[#091631] px-5 py-12 text-white">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d93a2e] text-white">
                <Presentation className="h-4 w-4" />
              </span>
              <span className="text-xl font-black">{siteName}</span>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              Create polished presentations, discover inspiring templates, and turn every idea into a story worth sharing.
            </p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Useful links</p>
            <div className="mt-5 grid gap-3 text-sm text-slate-300">
              <a href="/about" className="hover:text-white">About Us</a>
              <a href="/get-started" className="hover:text-white">Pricing</a>
              <a href="/contact" className="hover:text-white">Contact</a>
            </div>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Services</p>
            <div className="mt-5 grid gap-3 text-sm text-slate-300">
              <a href="/terms" className="hover:text-white">Terms & Conditions</a>
              <a href="/privacy" className="hover:text-white">Privacy Policy</a>
              <a href="/refund-policy" className="hover:text-white">Refund Policy</a>
            </div>
          </div>
        </div>
      </footer>
    ),
    card: "relative z-10 mx-auto mb-16 w-[calc(100%-2rem)] max-w-[460px] rounded-lg border border-[#eadfd7] bg-white px-6 py-8 shadow-[0_24px_70px_rgba(17,17,17,0.10)] sm:px-8",
    brand: "text-[#111111]",
    brandMark: "bg-[#d93a2e] text-white",
    title: "text-[#111111]",
    subtitle: "text-[#7d7872]",
    input: "border-[#edf0f4] bg-[#f3f6fb] text-[#111111] placeholder-[#8a9099] focus:border-[#e8665b] focus:ring-[#d93a2e]/15",
    link: "text-[#d93a2e] hover:text-[#c9362b]",
    button: "bg-[#d93a2e] text-white shadow-[0_14px_30px_rgba(217,58,46,0.22)] hover:bg-[#c9362b]",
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

function hexToRgb(value: string) {
  const clean = cleanColor(value).replace("#", "");
  if (!clean) return null;
  const hex = clean.length === 3
    ? clean.split("").map((char) => `${char}${char}`).join("")
    : clean.slice(0, 6);
  const int = Number.parseInt(hex, 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function luminance(color: string) {
  const rgb = hexToRgb(color);
  if (!rgb) return 1;
  const values = [rgb.r, rgb.g, rgb.b].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

function contrastRatio(foreground: string, background: string) {
  const fg = luminance(foreground);
  const bg = luminance(background);
  const lighter = Math.max(fg, bg);
  const darker = Math.min(fg, bg);
  return (lighter + 0.05) / (darker + 0.05);
}

function strongestTextColor(background: string) {
  return contrastRatio("#0f172a", background) >= contrastRatio("#ffffff", background)
    ? "#0f172a"
    : "#ffffff";
}

function readableColor(background: string, preferred: string, fallback?: string) {
  if (contrastRatio(preferred, background) >= 4.5) return preferred;
  if (fallback && contrastRatio(fallback, background) >= 4.5) return fallback;
  return strongestTextColor(background);
}

function readableMutedColor(background: string, preferred: string) {
  if (contrastRatio(preferred, background) >= 4.5) return preferred;
  const muted = luminance(background) > 0.55 ? "#475569" : "#cbd5e1";
  return readableColor(background, muted);
}

function renderTemplateSlot(slot: TemplateSlot | undefined, siteName: string) {
  return typeof slot === "function" ? slot(siteName) : slot;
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
  const cardTextColor = readableColor(colors.card_color, colors.text_color);
  const mutedTextColor = readableMutedColor(colors.card_color, colors.text_color);
  const primaryTextColor = readableColor(colors.card_color, colors.primary_color, cardTextColor);
  const inputTextColor = readableColor(colors.input_background_color, "#0f172a");
  const buttonTextColor = readableColor(colors.button_color, "#ffffff", "#0f172a");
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
      color: cardTextColor,
    },
    brandStyle: { color: primaryTextColor },
    brandMarkStyle: {
      backgroundColor: colors.primary_color,
      color: readableColor(colors.primary_color, colors.card_color),
    },
    titleStyle: { color: primaryTextColor },
    subtitleStyle: { color: mutedTextColor },
    inputStyle: {
      backgroundColor: colors.input_background_color,
      borderColor: colors.primary_color,
      color: inputTextColor,
      caretColor: inputTextColor,
    },
    linkStyle: { color: primaryTextColor },
    buttonStyle: {
      backgroundColor: colors.button_color,
      color: buttonTextColor,
    },
    errorStyle: {
      backgroundColor: "#fee2e2",
      borderColor: "#fca5a5",
      color: "#991b1b",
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
  loading,
  title,
  subtitle,
  children,
}: {
  site: SiteConfig | null;
  domain: string;
  isMissing: boolean;
  loading?: boolean;
  title: string;
  subtitle: string;
  children: (visuals: AuthVisuals) => ReactNode;
}) {
  if (loading) {
    return <div className="fixed inset-0 z-50 bg-[#f5f7fb]" />;
  }

  const visuals = getAuthVisuals(site);
  const siteName = authSiteName(site);

  return (
    <div className={visuals.variant.page} style={visuals.pageStyle}>
      {renderTemplateSlot(visuals.variant.stage, siteName)}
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
            <Brand siteName={siteName} visuals={visuals} />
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
      {renderTemplateSlot(visuals.variant.footer, siteName)}
    </div>
  );
}
