"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { company } from "@/content/site";
import { cx } from "@/components/ui/primitives";

/**
 * Website chat.
 *
 * With NEXT_PUBLIC_TAWK_ID set ("propertyId/widgetId" from a tawk.to account), the Chat button opens a real live chat
 * that the Network Resource team answers from the tawk.to dashboard or app.
 * Without it, the button opens this built-in chat panel, which sends the visitor's message to the team
 * (through NEXT_PUBLIC_QUOTE_ENDPOINT when set, otherwise through the visitor's email app).
 */

const OPEN_EVENT = "nr:open-chat";
const TAWK_ID = process.env.NEXT_PUBLIC_TAWK_ID;
const ENDPOINT = process.env.NEXT_PUBLIC_QUOTE_ENDPOINT;
const SALES = company.emails[0].address;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type TawkApi = { maximize?: () => void; onLoad?: () => void };
declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

export function openChat() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 12.5c0 3.9-3.6 7-8 7-1.2 0-2.3-.2-3.3-.6L4 20l1.3-3.6C4.5 15.3 4 14 4 12.5c0-3.9 3.6-7 8-7s8 3.1 8 7Z" />
      <path d="M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01" strokeWidth="2.4" />
    </svg>
  );
}

function openTawk(id: string) {
  if (window.Tawk_API?.maximize) {
    window.Tawk_API.maximize();
    return;
  }
  if (document.getElementById("tawk-script")) return;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  window.Tawk_API.onLoad = () => window.Tawk_API?.maximize?.();
  const s = document.createElement("script");
  s.id = "tawk-script";
  s.async = true;
  s.src = `https://embed.tawk.to/${id}`;
  s.charset = "UTF-8";
  s.setAttribute("crossorigin", "*");
  document.body.appendChild(s);
}

type Msg = { from: "team" | "you"; text: string };

const GREETING: Msg = {
  from: "team",
  text: "Hi, thanks for stopping by. What can we help you with? Leave your message and a member of our team will get back to you.",
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [identified, setIdentified] = useState<{ name: string; email: string } | null>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const nameId = useId();
  const emailId = useId();
  const msgId = useId();

  useEffect(() => {
    const onOpen = () => {
      if (TAWK_ID) openTawk(TAWK_ID);
      else setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => messageRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = identified?.name ?? String(fd.get("name") ?? "").trim().slice(0, 120);
    const email = identified?.email ?? String(fd.get("email") ?? "").trim().slice(0, 200);
    const text = String(fd.get("message") ?? "").trim().slice(0, 4000);
    if (!name) return setError("Please enter your name.");
    if (!EMAIL.test(email)) return setError("Please enter a valid email so we can reply.");
    if (!text) return setError("Please type a message.");
    setError(null);
    setIdentified({ name, email });
    setMessages((m) => [...m, { from: "you", text }]);
    if (messageRef.current) messageRef.current.value = "";

    if (!ENDPOINT) {
      const body = `Name: ${name}\nEmail: ${email}\n\n${text}`;
      window.location.href = `mailto:${SALES}?subject=${encodeURIComponent("Website chat message")}&body=${encodeURIComponent(body)}`;
      setMessages((m) => [
        ...m,
        { from: "team", text: `Thanks, ${name}. Your email app has opened with this message: press send and it reaches our team at ${SALES}.` },
      ]);
      return;
    }

    setSending(true);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ name, email, phone: "", service: "Website chat", message: text, source: "website-chat" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setMessages((m) => [...m, { from: "team", text: `Thanks, ${name}. Your message is with our team and we'll reply to ${email}.` }]);
    } catch {
      setMessages((m) => [
        ...m,
        { from: "team", text: `Sorry, that message didn't go through. Please call ${company.phones.tollFree.display} or email ${SALES}.` },
      ]);
    } finally {
      setSending(false);
    }
  }

  if (TAWK_ID) return null;

  const field =
    "w-full rounded-[10px] border border-bone-50/12 bg-ink-950/60 px-3.5 py-2.5 text-[0.95rem] text-bone-50 outline-none transition-colors placeholder:text-mist-500 focus:border-blue-400";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      data-lenis-prevent
      className={cx(
        "fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-[60] flex max-h-[min(36rem,calc(100svh-6rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[20px] border border-bone-50/10 bg-ink-900 shadow-[0_24px_60px_-24px_rgba(10,16,32,0.45)] transition-[opacity,transform,visibility] duration-300 ease-[var(--ease-out-expo)] max-md:max-h-[calc(100svh-11rem)] sm:right-6 md:bottom-6",
        open ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0",
      )}
    >
      <div className="flex items-center justify-between gap-4 bg-[#123a9c] px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-white/15">
            <ChatIcon className="size-[18px]" />
          </span>
          <div>
            <p id={titleId} className="font-display text-[1rem] font-semibold leading-tight">
              Chat with Network Resource
            </p>
            <p className="text-[0.8rem] text-white/75">Bay Area IT support team</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close chat"
          className="grid size-9 place-items-center rounded-full transition-colors hover:bg-white/15"
        >
          <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden="true">
            <path d="m2 2 10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-5" aria-live="polite">
        {messages.map((m, i) => (
          <p
            key={i}
            className={cx(
              "max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.92rem] leading-snug",
              m.from === "team" ? "rounded-tl-md bg-ink-800 text-bone-50" : "ml-auto rounded-tr-md bg-[#123a9c] text-white",
            )}
          >
            {m.text}
          </p>
        ))}
      </div>

      <form onSubmit={onSubmit} noValidate className="grid gap-2.5 border-t border-bone-50/[0.08] p-4">
        {!identified && (
          <div className="grid grid-cols-2 gap-2.5">
            <label htmlFor={nameId} className="sr-only">
              Name
            </label>
            <input id={nameId} name="name" autoComplete="name" placeholder="Name" className={field} />
            <label htmlFor={emailId} className="sr-only">
              Email
            </label>
            <input id={emailId} name="email" type="email" autoComplete="email" placeholder="Email" className={field} />
          </div>
        )}
        <div className="flex items-end gap-2.5">
          <label htmlFor={msgId} className="sr-only">
            Message
          </label>
          <textarea
            ref={messageRef}
            id={msgId}
            name="message"
            rows={2}
            placeholder="Type your message"
            className={cx(field, "resize-none")}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-signal-500 text-white transition-colors hover:bg-signal-600 disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h13M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        {error && <p className="text-[0.85rem] text-signal-400">{error}</p>}
        <p className="text-[0.8rem] text-mist-500">
          Prefer to talk? Call{" "}
          <a href={`tel:${company.phones.tollFree.tel}`} className="font-semibold text-mist-300 hover:text-bone-50">
            {company.phones.tollFree.display}
          </a>
        </p>
      </form>
    </div>
  );
}
