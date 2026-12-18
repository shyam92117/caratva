"use client";

import { useState } from "react";
import { save } from "@/lib/firebase";
import { cleanName, cleanPhone } from "@/lib/validate";
import styles from "./ContactForm.module.css";

type Props = {
  target: "holds" | "requests";
  kind?: "concierge" | "invitation";
  stoneSlug?: string;
  message?: string;
  withMessage?: boolean;
  submitLabel: string;
  doneTitle: string;
  doneText: string;
  idPrefix: string;
};

type State = { status: "idle" | "sending" | "done" | "preview" | "error"; errors: Record<string, string> };

export function ContactForm({ target, kind, stoneSlug, message: initial, withMessage, submitLabel, doneTitle, doneText, idPrefix }: Props) {
  const [state, setState] = useState<State>({ status: "idle", errors: {} });
  const [message, setMessage] = useState(initial ?? "");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = cleanName(String(f.get("name") ?? ""));
    const phone = cleanPhone(String(f.get("phone") ?? ""));
    const city = String(f.get("city") ?? "").trim().slice(0, 60);
    const errors: Record<string, string> = {};
    if (!name) errors.name = "Enter your name, at least two letters.";
    if (!phone) errors.phone = "Enter a 10-digit Indian mobile number, for example 98200 12345.";
    if (Object.keys(errors).length) {
      setState({ status: "idle", errors });
      const first = e.currentTarget.querySelector<HTMLInputElement>(`[name="${Object.keys(errors)[0]}"]`);
      first?.focus();
      return;
    }
    setState({ status: "sending", errors: {} });
    try {
      const data: Record<string, string | undefined> =
        target === "holds"
          ? { stoneSlug, name: name!, phone: phone!, city, status: "requested" }
          : { kind, name: name!, phone: phone!, city, message: message.trim().slice(0, 1000), stoneSlug, status: "new" };
      const saved = await save(target, data);
      setState({ status: saved ? "done" : "preview", errors: {} });
    } catch {
      setState({ status: "error", errors: {} });
    }
  }

  if (state.status === "done" || state.status === "preview") {
    return (
      <div className={styles.done} role="status">
        <p className={styles.doneTitle}>{doneTitle}</p>
        <p>{doneText}</p>
        {state.status === "preview" && <p className={styles.note}>Preview only: nothing was sent from this test version.</p>}
      </div>
    );
  }

  const err = (k: string) => state.errors[k];
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <label htmlFor={`${idPrefix}-name`}>Your name</label>
      <input id={`${idPrefix}-name`} name="name" autoComplete="name" required aria-invalid={Boolean(err("name"))} aria-describedby={err("name") ? `${idPrefix}-name-err` : undefined} />
      {err("name") && <p id={`${idPrefix}-name-err`} className={styles.error}>{err("name")}</p>}

      <label htmlFor={`${idPrefix}-phone`}>WhatsApp number</label>
      <input id={`${idPrefix}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98200 12345" required aria-invalid={Boolean(err("phone"))} aria-describedby={err("phone") ? `${idPrefix}-phone-err` : undefined} />
      {err("phone") && <p id={`${idPrefix}-phone-err`} className={styles.error}>{err("phone")}</p>}

      <label htmlFor={`${idPrefix}-city`}>City <span className={styles.optional}>(optional)</span></label>
      <input id={`${idPrefix}-city`} name="city" autoComplete="address-level2" maxLength={60} />

      {withMessage && (
        <>
          <label htmlFor={`${idPrefix}-message`}>What would you like to see? <span className={styles.optional}>(optional)</span></label>
          <textarea id={`${idPrefix}-message`} name="message" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
        </>
      )}

      <button className="button" type="submit" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending…" : submitLabel}
      </button>
      {state.status === "error" && (
        <p className={styles.error} role="alert">That did not go through. Check your connection and try again.</p>
      )}
    </form>
  );
}
