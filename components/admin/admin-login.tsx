"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "../wordmark";
import { api } from "./api";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center bg-night px-5">
      <form
        className="w-full max-w-sm rounded-[2rem] bg-paper p-10 text-center"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError("");
          try {
            await api("/api/admin/login", "POST", { password });
            router.refresh();
          } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Sign-in failed");
            setBusy(false);
          }
        }}
      >
        <Wordmark size="md" />
        <p className="tracking-caps mt-8 text-[10px] uppercase text-stone">Team sign-in</p>
        <input
          type="password"
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          className="mt-4 w-full rounded-full border border-line px-5 py-3.5 text-center outline-none focus:border-ink"
        />
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={busy || !password} className="tracking-caps mt-5 w-full rounded-full bg-ink py-3.5 text-[11px] font-semibold uppercase text-paper disabled:opacity-40">
          {busy ? "…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
