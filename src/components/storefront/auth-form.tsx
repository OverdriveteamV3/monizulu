"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthForm({ mode }: { mode: "login" | "signup" | "forgot" | "reset" }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = createBrowserSupabase();
    if (!client) {
      setMessage("Authentication requires Supabase environment variables.");
      return;
    }
    setLoading(true);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const email = String(data.email ?? "");
    const password = String(data.password ?? "");
    let error = null;
    if (mode === "login") {
      ({ error } = await client.auth.signInWithPassword({ email, password }));
      if (!error) router.push("/account");
    } else if (mode === "signup") {
      ({ error } = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      }));
      if (!error) setMessage("Check your email to confirm your account.");
    } else if (mode === "forgot") {
      ({ error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
      }));
      if (!error) setMessage("Check your email for a reset link.");
    } else {
      ({ error } = await client.auth.updateUser({ password }));
      if (!error) router.push("/account");
    }
    if (error) setMessage(error.message);
    setLoading(false);
  }

  async function magicLink() {
    const client = createBrowserSupabase();
    const email = String(new FormData(document.querySelector("form")!).get("email"));
    if (!client || !email) {
      setMessage("Enter your email first.");
      return;
    }
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setMessage(error?.message ?? "Check your email for a secure sign-in link.");
  }

  function googleSignInDemo() {
    setMessage("Google sign-in is not wired up in this demo.");
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-5">
      {mode !== "reset" && (
        <label className="block text-xs">
          Email address
          <input
            name="email"
            required
            type="email"
            autoComplete="email"
            className="mt-2 min-h-12 w-full border bg-surface px-3"
          />
        </label>
      )}
      {mode !== "forgot" && (
        <label className="block text-xs">
          {mode === "reset" ? "New password" : "Password"}
          <input
            name="password"
            required
            minLength={8}
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="mt-2 min-h-12 w-full border bg-surface px-3"
          />
        </label>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading
          ? "Please wait…"
          : mode === "login"
            ? "Sign in"
            : mode === "signup"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Update password"}
      </Button>
      {mode === "login" && (
        <>
          <Button type="button" variant="outline" className="w-full" onClick={magicLink}>
            Email me a sign-in link
          </Button>
          <Button type="button" variant="outline" className="w-full" onClick={googleSignInDemo}>
            <GoogleMark />
            Continue with Google
          </Button>
        </>
      )}
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>
      <div className="text-center text-xs">
        {mode === "login" ? (
          <>
            <Link href="/forgot-password" className="underline">
              Forgot password?
            </Link>
            <p className="mt-4">
              New here?{" "}
              <Link href="/signup" className="underline">
                Create an account
              </Link>
            </p>
          </>
        ) : (
          <Link href="/login" className="underline">
            Back to sign in
          </Link>
        )}
      </div>
    </form>
  );
}