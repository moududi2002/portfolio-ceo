"use client";

import type { Field } from "@portfolio/content";
import { useRouter } from "next/navigation";
import { type FormEvent, useId, useState } from "react";
import { ApiError, api, messageOf } from "@/lib/admin-api";
import type { Errors } from "./fields";
import { PageTitle } from "./shell";
import { useToast } from "./toast";

const inputs: (Pick<Field, "name" | "label" | "help"> & { type: string; autoComplete: string })[] = [
  { name: "email", label: "Sign-in email", type: "email", autoComplete: "username" },
  { name: "newPassword", label: "New password", help: "At least 10 characters. Leave empty to keep the current one. Changing it signs out your other devices.", type: "password", autoComplete: "new-password" },
  { name: "currentPassword", label: "Current password", help: "Needed for any change on this page.", type: "password", autoComplete: "current-password" },
];

export function AccountForm({ email }: { email: string }) {
  const id = useId();
  const router = useRouter();
  const toast = useToast();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    try {
      await api("/auth/account", { method: "PUT", json: Object.fromEntries(new FormData(form)) });
      setErrors({});
      for (const name of ["newPassword", "currentPassword"]) (form.elements.namedItem(name) as HTMLInputElement).value = "";
      toast("Account updated");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.fields);
      toast(messageOf(error), "bad");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title="Account" help="There is one admin account for this website." />
      <form method="post" noValidate onSubmit={submit} className="grid max-w-md gap-6">
        {inputs.map(({ name, label, help, type, autoComplete }) => {
          const error = errors[name];
          return (
            <div key={name}>
              <label htmlFor={id + name} className="mb-1.5 block font-semibold">
                {label}
              </label>
              <input
                id={id + name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                defaultValue={name === "email" ? email : ""}
                aria-invalid={error ? true : undefined}
                aria-describedby={error || help ? `${id}${name}-note` : undefined}
                className="field"
              />
              {(error || help) && (
                <p id={`${id}${name}-note`} className={`mt-1.5 text-[0.95rem] ${error ? "text-danger" : "text-soft"}`}>
                  {error ?? help}
                </p>
              )}
            </div>
          );
        })}
        <button type="submit" disabled={busy} className="button button-solid justify-self-start">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </>
  );
}
