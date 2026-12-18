"use client";

import { contactSchema } from "@portfolio/content";
import { CheckCircle, PaperPlaneTilt } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { type FormEvent, type ReactNode, useState } from "react";

type Errors = Record<string, string>;

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`contact-${name}-error`} className="mt-1.5 text-[0.95rem] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const checked = contactSchema.safeParse(values);
    setProblem("");
    if (!checked.success) {
      const found: Errors = {};
      for (const issue of checked.error.issues) found[String(issue.path[0])] ??= issue.message;
      setErrors(found);
      form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/public/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(checked.data),
      });
      if (response.status === 429) throw new Error("Several messages were just sent from your network. Wait ten minutes, or write by email.");
      if (!response.ok) throw new Error("The message was not sent. Try again, or write by email.");
      setStatus("sent");
    } catch (error) {
      setStatus("idle");
      setProblem(error instanceof TypeError ? "You seem to be offline. Check your connection and send again." : (error as Error).message);
    }
  }

  if (status === "sent") {
    return (
      <motion.div role="status" className="rounded-lg bg-mist p-8" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <CheckCircle weight="duotone" className="size-12 text-leaf" aria-hidden />
        <p className="mt-4 font-serif text-2xl">Message sent</p>
        <p className="mt-1 text-soft">You will get a reply at the email address you entered.</p>
        <button type="button" className="button button-line mt-6" onClick={() => setStatus("idle")}>
          Write another message
        </button>
      </motion.div>
    );
  }

  const aria = (name: string) => ({
    id: `contact-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Your name" error={errors.name}>
          <input {...aria("name")} autoComplete="name" className="field" />
        </Field>
        <Field name="email" label="Your email" error={errors.email}>
          <input {...aria("email")} type="email" autoComplete="email" className="field" />
        </Field>
      </div>
      <Field name="subject" label="Subject (optional)" error={errors.subject}>
        <input {...aria("subject")} className="field" />
      </Field>
      <Field name="message" label="Message" error={errors.message}>
        <textarea {...aria("message")} rows={6} className="field resize-y" />
      </Field>
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {problem && (
        <p role="alert" className="text-danger">
          {problem}
        </p>
      )}
      <button type="submit" disabled={status === "sending"} className="button button-solid justify-self-start">
        <PaperPlaneTilt weight="fill" aria-hidden /> {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
