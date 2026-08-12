"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/auth/client";
import { useSiteConfig } from "@/app/hooks/useSiteConfig";
import { AuthTemplateFrame } from "@/app/(auth)/components/AuthTemplateShell";

function withSiteDomain(path: string, domain: string) {
  if (!domain) return path;
  const url = new URL(path, "http://local");
  url.searchParams.set("siteDomain", domain);
  return `${url.pathname}${url.search}`;
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { site, domain, loading: siteLoading, isMissing } = useSiteConfig(searchParams);
  const redirectTo = searchParams.get("redirectTo") ?? "/";
  const urlError = searchParams.get("error");
  const message = searchParams.get("message");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "auth_callback_failed" ? "Authentication failed. Please try again." : null
  );
  const [view, setView] = useState<"login" | "forgot">("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const authClient = createClient();

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await authClient.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  const openForgotPassword = () => {
    setForgotEmail(email);
    setForgotSent(false);
    setForgotError(null);
    setView("forgot");
  };

  const backToLogin = () => {
    setView("login");
    setForgotSent(false);
    setForgotError(null);
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    setForgotLoading(true);
    setForgotError(null);

    const resetUrl = new URL("/reset-password", window.location.origin);
    if (domain) resetUrl.searchParams.set("siteDomain", domain);

    const { error } = await authClient.auth.resetPasswordForEmail(forgotEmail, {
      redirectTo: resetUrl.toString(),
    });

    if (error) {
      setForgotError(error.message);
      setForgotLoading(false);
      return;
    }

    setForgotSent(true);
    setForgotLoading(false);
  };

  const title = view === "forgot"
    ? forgotSent ? "Check Your Email" : "Reset Password"
    : "Welcome Back";
  const subtitle = view === "forgot"
    ? forgotSent ? "We sent a password reset link." : "Enter your email and we will send you a reset link."
    : "Login to continue to your dashboard";

  return (
    <AuthTemplateFrame
      site={site}
      domain={domain}
      isMissing={isMissing}
      loading={siteLoading}
      title={title}
      subtitle={subtitle}
    >
      {(visuals) => (
        <>
          {view === "forgot" ? (
            forgotSent ? (
              <div className="text-center">
                <div
                  className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border"
                  style={{
                    borderColor: visuals.colors.primary_color,
                    color: visuals.colors.primary_color,
                    backgroundColor: visuals.colors.input_background_color,
                  }}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <p className={`text-sm ${visuals.variant.subtitle}`} style={visuals.subtitleStyle}>
                  Reset link sent to <span className="font-semibold">{forgotEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={backToLogin}
                  className={`mt-6 text-sm font-medium transition ${visuals.variant.link}`}
                  style={visuals.linkStyle}
                >
                  Back to login
                </button>
              </div>
            ) : (
              <>
                {forgotError && (
                  <div className={`mb-4 rounded-md border p-3 text-sm ${visuals.variant.error}`} style={visuals.errorStyle}>
                    {forgotError}
                  </div>
                )}

                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(event) => setForgotEmail(event.target.value)}
                    required
                    placeholder="you@example.com"
                    className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
                    style={visuals.inputStyle}
                  />

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className={`h-[52px] w-full rounded-lg text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${visuals.variant.button}`}
                    style={visuals.buttonStyle}
                  >
                    {forgotLoading ? "Sending..." : "Send reset link"}
                  </button>
                </form>

                <p className={`mt-6 text-center text-sm ${visuals.variant.subtitle}`} style={visuals.subtitleStyle}>
                  Remember your password?{" "}
                  <button
                    type="button"
                    onClick={backToLogin}
                    className={`${visuals.variant.link} font-medium transition`}
                    style={visuals.linkStyle}
                  >
                    Sign in
                  </button>
                </p>
              </>
            )
          ) : (
            <>
              {error && (
                <div className={`mb-4 rounded-md border p-3 text-sm ${visuals.variant.error}`} style={visuals.errorStyle}>
                  {error}
                </div>
              )}

              {message === "account_created" && !error && (
                <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  Account successfully created. Please sign in.
                </div>
              )}

              {message === "password_updated" && !error && (
                <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  Password updated successfully. Please sign in.
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="testuser@example.com"
                  className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
                  style={visuals.inputStyle}
                />

                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  placeholder="Password"
                  className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
                  style={visuals.inputStyle}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={openForgotPassword}
                    className={`text-sm transition ${visuals.variant.link}`}
                    style={visuals.linkStyle}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`h-[52px] w-full rounded-lg text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${visuals.variant.button}`}
                  style={visuals.buttonStyle}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              <p className={`mt-6 text-center text-sm ${visuals.variant.subtitle}`} style={visuals.subtitleStyle}>
                Do not have an account?{" "}
                <Link
                  href={withSiteDomain("/signup", domain)}
                  className={`${visuals.variant.link} font-medium transition`}
                  style={visuals.linkStyle}
                >
                  Sign up
                </Link>
              </p>
            </>
          )}
        </>
      )}
    </AuthTemplateFrame>
  );
}
