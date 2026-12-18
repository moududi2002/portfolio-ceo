"use client";

import type { SITE_GROUPS } from "@portfolio/content";
import { type FormEvent, useRef, useState } from "react";
import { ApiError, api, messageOf } from "@/lib/admin-api";
import { type Errors, Fields, focusFirstError, type Values } from "./fields";
import { LoadState } from "./load-state";
import { PageTitle } from "./shell";
import { useToast } from "./toast";
import { useResource, useUnsavedWarning } from "./use-resource";

export function SiteEditor({ group }: { group: (typeof SITE_GROUPS)[number] }) {
  const { data, setData, problem, load } = useResource<Values>("/admin/site");
  const [draft, setDraft] = useState<Values | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  useUnsavedWarning(draft !== null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setBusy(true);
    try {
      // Only this page's fields are sent, so two open tabs do not undo each other.
      const own = Object.fromEntries(group.fields.map(({ name }) => [name, draft[name]]));
      setData(await api<Values>("/admin/site", { method: "PUT", json: own }));
      setDraft(null);
      setErrors({});
      toast("Saved. The website is updated.");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.fields);
        focusFirstError(form.current, error.fields);
      }
      toast(messageOf(error), "bad");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle title={group.label} help={group.help} />
      {data ? (
        <form ref={form} noValidate onSubmit={save}>
          <Fields fields={group.fields} values={draft ?? data} errors={errors} onChange={setDraft} />
          <div className="sticky bottom-0 mt-8 flex items-center gap-4 border-t border-line bg-white py-4">
            <button type="submit" disabled={!draft || busy} className="button button-solid">
              {busy ? "Saving…" : "Save changes"}
            </button>
            {draft && (
              <button
                type="button"
                onClick={() => {
                  setDraft(null);
                  setErrors({});
                }}
                className="button button-line"
              >
                Discard
              </button>
            )}
          </div>
        </form>
      ) : (
        <LoadState problem={problem} retry={load} />
      )}
    </>
  );
}
