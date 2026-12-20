"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { theme } from "@/lib/theme";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/game";
  const configured = useMemo(() => isSupabaseConfigured(), []);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!configured) {
      setError("Add the Supabase keys to .env.local before logging in.");
      return;
    }

    setBusy(true);
    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      setBusy(false);
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      setMessage("Account created. If email confirmation is off, you can log in now.");
      setMode("login");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  return (
    <main style={theme.container}>
      <div style={theme.panel}>
        <h1 style={theme.title}>{mode === "login" ? "Log in" : "Sign up"}</h1>
        {!configured && (
          <p style={theme.error}>
            Supabase is not configured yet. Copy .env.example to .env.local and
            add your project keys.
          </p>
        )}
        {error && <p style={theme.error}>{error}</p>}
        {message && <p style={theme.muted}>{message}</p>}
        <form onSubmit={onSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={theme.input}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={theme.input}
            required
            minLength={6}
          />
          <button type="submit" style={theme.button} disabled={busy}>
            {busy ? "Working..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>
        <p style={{ ...theme.muted, marginTop: "1rem" }}>
          {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
              setMessage("");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#00ff00",
              cursor: "pointer",
              fontFamily: "monospace",
              textDecoration: "underline",
            }}
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main style={theme.container}>
          <p>Loading...</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
