"use client";

import { useEffect, useRef, useState } from "react";
import { getStone } from "@/lib/stones";
import type { Channel, TalkDetail } from "@/lib/talk";
import { ContactForm } from "./ContactForm";
import styles from "./Concierge.module.css";

const channels: { id: Channel; label: string; note: string }[] = [
  { id: "whatsapp", label: "WhatsApp", note: "A gemologist messages you, usually within minutes in working hours." },
  { id: "video", label: "Video call", note: "See the actual stone under a loupe, live, at a time you choose." },
  { id: "visit", label: "Home or office visit", note: "In Mumbai, Surat and Delhi, with an insured courier and a gemologist." },
];

/** "Talk to a gemologist": a real person, opened from a button on every page. */
export function Concierge() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [detail, setDetail] = useState<TalkDetail>({});
  const [channel, setChannel] = useState<Channel>("whatsapp");
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(false);

  // The floating button waits until you scroll, so it never covers the first screen's own buttons.
  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const open = (e: Event) => {
      const d = (e as CustomEvent<TalkDetail>).detail ?? {};
      setDetail(d);
      setChannel(d.channel ?? "whatsapp");
      setRound((r) => r + 1);
      dialog.current?.showModal();
    };
    window.addEventListener("caratva:talk", open);
    return () => window.removeEventListener("caratva:talk", open);
  }, []);

  const stone = detail.stoneSlug ? getStone(detail.stoneSlug) : undefined;
  const chosen = channels.find((c) => c.id === channel)!;
  const message = [`Preferred: ${chosen.label}.`, stone ? `About: ${stone.kind}, ${stone.carat} ct (${stone.reportNo}).` : "", detail.message ?? ""].filter(Boolean).join(" ");

  return (
    <>
      <button type="button" className={styles.fab} data-shown={shown} onClick={() => window.dispatchEvent(new CustomEvent("caratva:talk", { detail: {} }))}>
        <span className={styles.dot} aria-hidden />
        Talk to a gemologist
      </button>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="talk-title" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className={styles.panel}>
          <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close">
            ×
          </button>
          <h2 id="talk-title">Talk to a gemologist</h2>
          <p className={styles.lede}>A real person who knows stones, never a chatbot. No sales script; if a stone isn&rsquo;t right for you, we&rsquo;ll say so.</p>
          {stone && (
            <p className={styles.attached}>
              Attached: <strong>{stone.kind}, {stone.carat} ct</strong>, report {stone.reportNo}
            </p>
          )}
          <fieldset className={styles.channels}>
            <legend className="visually-hidden">How would you like to talk?</legend>
            {channels.map((c) => (
              <label key={c.id} data-on={c.id === channel}>
                <input type="radio" name="channel" value={c.id} checked={c.id === channel} onChange={() => setChannel(c.id)} />
                <span className={styles.channelName}>{c.label}</span>
                <span className={styles.channelNote}>{c.note}</span>
              </label>
            ))}
          </fieldset>
          <ContactForm
            key={`${round}-${channel}`}
            target="requests"
            kind="concierge"
            stoneSlug={stone?.slug}
            message={message}
            withMessage
            submitLabel="Ask a gemologist to reach me"
            doneTitle="A gemologist will reach you soon"
            doneText="Expect a WhatsApp message from Caratva. We'll never share your number."
            idPrefix="talk"
          />
        </div>
      </dialog>
    </>
  );
}
