"use client";

import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { api, messageOf } from "@/lib/admin-api";

export function LoginForm() {
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      await api("/auth/login", { method: "POST", json: Object.fromEntries(new FormData(event.currentTarget)) });
      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setProblem(messageOf(error));
      setBusy(false);
    }
  }

  return (
    // method="post" keeps the password out of the address bar if JavaScript has not loaded yet.
    <form method="post" onSubmit={submit} className="grid gap-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block font-semibold">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block font-semibold">
          Password
        </label>
        <div className="relative">
          <input id="password" name="password" type={visible ? "text" : "password"} required autoComplete="current-password" className="field pr-12" />
          <button type="button" onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-soft hover:text-ink">
            {visible ? <EyeSlash size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            <span className="sr-only">{visible ? "Hide password" : "Show password"}</span>
          </button>
        </div>
      </div>
      {problem && (
        <p role="alert" className="text-danger">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className="button button-solid">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
