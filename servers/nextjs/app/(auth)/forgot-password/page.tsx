"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/auth/client";
import { useSiteConfig } from "@/app/hooks/useSiteConfig";
import { AuthTemplateFrame } from "@/app/(auth)/components/AuthTemplateShell";

function withSiteDomain(path: string, domain: string) {
  if (!domain) return path;
  const url = new URL(path, "http://local");
  url.searchParams.set("siteDomain", domain);
  return `${url.pathname}${url.search}`;
}

export default function ForgotPasswordPage() {
  const searchParams = useSearchParams();
  const { site, domain, loading: siteLoading, isMissing } = useSiteConfig(searchParams);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authClient = createClient();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const resetUrl = new URL("/reset-password", window.location.origin);
    if (domain) resetUrl.searchParams.set("siteDomain", domain);

    const { error } = await authClient.auth.resetPasswordForEmail(email, {
      redirectTo: resetUrl.toString(),
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <AuthTemplateFrame
      site={site}
      domain={domain}
      isMissing={isMissing}
      loading={siteLoading}
      title={sent ? "Check Your Email" : "Reset Password"}
      subtitle={sent ? "We sent a password reset link." : "Enter your email and we will send you a reset link."}
    >
      {(visuals) => (
        sent ? (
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
              Reset link sent to <span className="font-semibold">{email}</span>.
            </p>
            <Link
              href={withSiteDomain("/login", domain)}
              className={`mt-6 inline-block text-sm font-medium transition ${visuals.variant.link}`}
              style={visuals.linkStyle}
            >
              Back to login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className={`mb-4 rounded-md border p-3 text-sm ${visuals.variant.error}`} style={visuals.errorStyle}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="you@example.com"
                className={`h-[50px] w-full rounded-lg border px-4 text-sm outline-none transition focus:ring-4 ${visuals.variant.input}`}
                style={visuals.inputStyle}
              />

              <button
                type="submit"
                disabled={loading}
                className={`h-[52px] w-full rounded-lg text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${visuals.variant.button}`}
                style={visuals.buttonStyle}
              >
                {loading ? "Sending..." : "Send reset link"}
              </button>
            </form>

            <p className={`mt-6 text-center text-sm ${visuals.variant.subtitle}`} style={visuals.subtitleStyle}>
              Remember your password?{" "}
              <Link
                href={withSiteDomain("/login", domain)}
                className={`${visuals.variant.link} font-medium transition`}
                style={visuals.linkStyle}
              >
                Sign in
              </Link>
            </p>
          </>
        )
      )}
    </AuthTemplateFrame>
  );
}
