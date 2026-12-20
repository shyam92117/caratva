"use client";

import { useEffect, useState } from "react";
import { pieces } from "@/lib/pieces";
import { save } from "@/lib/firebase";
import { cleanName, cleanPhone } from "@/lib/validate";
import styles from "./Commission.module.css";

const starts = [...pieces.map((p) => ({ id: p.id as string, label: p.name })), { id: "unseen", label: "Something no one has seen" }];
const occasions = ["A wedding", "An heirloom for the family", "A milestone", "A gift", "For myself"];
const scales = ["₹25 lakh and above", "₹1 crore and above", "The piece decides"];
const timings = ["Within 3 months", "Within 6 months", "When it is right"];

type Status = "idle" | "sending" | "done" | "preview" | "error";

/** A private commission: what to begin from, the occasion, the scale, and how to reach you. */
export function Commission() {
  const [start, setStart] = useState("unseen");
  const [occasion, setOccasion] = useState(occasions[0]);
  const [scale, setScale] = useState(scales[2]);
  const [timing, setTiming] = useState(timings[1]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const pick = (id?: string | null) => id && starts.some((s) => s.id === id) && setStart(id);
    try {
      pick(sessionStorage.getItem("caratva-piece"));
    } catch {}
    const on = (e: Event) => pick((e as CustomEvent<string>).detail);
    window.addEventListener("caratva:piece", on);
    return () => window.removeEventListener("caratva:piece", on);
  }, []);

  useEffect(() => {
    const on = (e: Event) => {
      const o = (e as CustomEvent<string>).detail;
      if (occasions.includes(o)) setOccasion(o);
    };
    window.addEventListener("caratva:occasion", on);
    return () => window.removeEventListener("caratva:occasion", on);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = cleanName(String(f.get("name") ?? ""));
    const phone = cleanPhone(String(f.get("phone") ?? ""));
    const city = String(f.get("city") ?? "").trim().slice(0, 60);
    const note = String(f.get("note") ?? "").trim();
    const errs: Record<string, string> = {};
    if (!name) errs.name = "Your name, please, at least two letters.";
    if (!phone) errs.phone = "A 10-digit Indian mobile number, for example 98200 12345.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    const begin = starts.find((s) => s.id === start)!.label;
    const message = `Commission. Begin from: ${begin}. Occasion: ${occasion}. Scale: ${scale}. Timing: ${timing}.${note ? ` Note: ${note}` : ""}`.slice(0, 1000);
    setStatus("sending");
    try {
      const saved = await save("requests", { kind: "concierge", name: name!, phone: phone!, city, message, status: "new" });
      setStatus(saved ? "done" : "preview");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done" || status === "preview") {
    return (
      <div className={`glass ${styles.panel} ${styles.done}`} role="status">
        <p className={styles.doneTitle}>Your commission is in the ledger</p>
        <p>The head of the atelier will message you on WhatsApp to arrange a private sitting, at our salon or wherever you prefer. Nothing is made, and nothing is owed, until you have seen your sketch.</p>
        {status === "preview" && <p className={styles.small}>Preview only: nothing was sent from this test version.</p>}
      </div>
    );
  }

  return (
    <form className={`glass ${styles.panel}`} onSubmit={submit} noValidate>
      <fieldset>
        <legend>Begin from</legend>
        <div className={styles.chips}>
          {starts.map((s) => (
            <button key={s.id} type="button" aria-pressed={start === s.id} onClick={() => setStart(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={styles.row}>
        <fieldset>
          <legend>The occasion</legend>
          <div className={styles.chips}>
            {occasions.map((o) => (
              <button key={o} type="button" aria-pressed={occasion === o} onClick={() => setOccasion(o)}>{o}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>The scale</legend>
          <div className={styles.chips}>
            {scales.map((o) => (
              <button key={o} type="button" aria-pressed={scale === o} onClick={() => setScale(o)}>{o}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>When</legend>
          <div className={styles.chips}>
            {timings.map((o) => (
              <button key={o} type="button" aria-pressed={timing === o} onClick={() => setTiming(o)}>{o}</button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className={styles.fields}>
        <label>
          <span>Your name</span>
          <input name="name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "c-name-err" : undefined} />
          {errors.name && <span id="c-name-err" className={styles.error}>{errors.name}</span>}
        </label>
        <label>
          <span>WhatsApp number</span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98200 12345" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "c-phone-err" : undefined} />
          {errors.phone && <span id="c-phone-err" className={styles.error}>{errors.phone}</span>}
        </label>
        <label>
          <span>City <span className={styles.optional}>(optional)</span></span>
          <input name="city" autoComplete="address-level2" maxLength={60} />
        </label>
        <label className={styles.wide}>
          <span>Anything we should know <span className={styles.optional}>(optional)</span></span>
          <textarea name="note" rows={3} maxLength={600} placeholder="A stone in the family, a name to engrave, a date it must be ready by" />
        </label>
      </div>

      <div className={styles.submit}>
        <button className="button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Request a private sitting"}
        </button>
        <p className={styles.small}>Seen only by the head of the atelier. We never share your name, and we never show your piece to anyone else.</p>
      </div>
      {status === "error" && <p className={styles.error} role="alert">That did not go through. Check your connection and try again.</p>}
    </form>
  );
}
