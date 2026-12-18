"use client";

import type { ContactMessage } from "@portfolio/content";
import { EnvelopeSimple, EnvelopeSimpleOpen } from "@phosphor-icons/react";
import { useState } from "react";
import { api, messageOf } from "@/lib/admin-api";
import { LoadState } from "./load-state";
import { MESSAGES_CHANGED, PageTitle } from "./shell";
import { useToast } from "./toast";
import { useResource } from "./use-resource";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export function Inbox() {
  const { data, setData, problem, load } = useResource<ContactMessage[]>("/admin/messages");
  const [openId, setOpenId] = useState("");
  const [deleting, setDeleting] = useState("");
  const toast = useToast();

  async function change(action: () => Promise<unknown>, next: ContactMessage[], text?: string) {
    const before = data;
    setData(next);
    try {
      await action();
      window.dispatchEvent(new Event(MESSAGES_CHANGED));
      if (text) toast(text);
    } catch (error) {
      setData(before);
      toast(messageOf(error), "bad");
    }
  }
  const mark = (message: ContactMessage, read: boolean) =>
    change(
      () => api(`/admin/messages/${message.id}`, { method: "PATCH", json: { read } }),
      (data ?? []).map((item) => (item.id === message.id ? { ...item, read } : item)),
    );

  if (!data) return <LoadState problem={problem} retry={load} />;
  return (
    <>
      <PageTitle title="Messages" help="Sent with the contact form on the website." />
      {data.length === 0 && <p className="border-t border-line py-10 text-soft">No messages yet. New ones appear here.</p>}
      <ul className="border-b border-line">
        {data.map((message) => {
          const open = openId === message.id;
          const Mark = message.read ? EnvelopeSimpleOpen : EnvelopeSimple;
          return (
            <li key={message.id} className="border-t border-line">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                  setOpenId(open ? "" : message.id);
                  setDeleting("");
                  if (!open && !message.read) void mark(message, true);
                }}
                className="flex w-full items-center gap-4 py-3.5 text-left hover:text-tie"
              >
                <Mark size={22} weight={message.read ? "regular" : "fill"} className={message.read ? "shrink-0 text-soft" : "shrink-0 text-tie"} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${message.read ? "" : "font-semibold"}`}>
                    {message.name}
                    {!message.read && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="block truncate text-[0.95rem] text-soft">{message.subject || message.message}</span>
                </span>
                <time dateTime={message.createdAt} className="shrink-0 text-sm text-soft max-sm:hidden">
                  {date.format(new Date(message.createdAt))}
                </time>
              </button>
              {open && (
                <div className="pb-6 pl-[2.4rem]">
                  {message.subject && <h2 className="text-xl">{message.subject}</h2>}
                  <p className="mt-2 max-w-prose whitespace-pre-wrap">{message.message}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a href={`mailto:${message.email}?subject=${encodeURIComponent(message.subject ? `Re: ${message.subject}` : "Your message")}`} className="button button-solid">
                      Reply to {message.email}
                    </a>
                    <button type="button" onClick={() => mark(message, false).then(() => setOpenId(""))} className="button button-line">
                      Mark as unread
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleting === message.id
                          ? change(
                              () => api(`/admin/messages/${message.id}`, { method: "DELETE" }),
                              data.filter((item) => item.id !== message.id),
                              "Message deleted",
                            )
                          : setDeleting(message.id)
                      }
                      className="min-h-11 px-2 font-semibold text-danger hover:underline"
                    >
                      {deleting === message.id ? "Delete for good?" : "Delete"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
