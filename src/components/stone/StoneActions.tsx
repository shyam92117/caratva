"use client";

import { useEffect, useState } from "react";
import { gradeMeaning } from "@/lib/grades";
import { openTalk } from "@/lib/talk";
import { ContactForm } from "@/components/ContactForm";
import styles from "./StoneActions.module.css";

/** A grade you can tap to read what it means, in plain words. */
export function Grade({ label, value }: { label: string; value: string }) {
  const [open, setOpen] = useState(false);
  const meaning = gradeMeaning[value];
  if (!meaning) {
    return (
      <span className={styles.grade}>
        <span className={styles.gradeLabel}>{label}</span> {value}
      </span>
    );
  }
  return (
    <span className={styles.gradeWrap}>
      <button type="button" className={styles.grade} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={styles.gradeLabel}>{label}</span> {value}
      </button>
      {open && (
        <span className={styles.meaning} role="note">
          {meaning}
        </span>
      )}
    </span>
  );
}

/** "Hold this stone for 48 hours": the one thing that calms the fear of losing it while you think. */
export function HoldPanel({ slug, name }: { slug: string; name: string }) {
  return (
    <div id="hold" className={styles.hold}>
      <h2>Hold it for 48 hours</h2>
      <p>Nobody else can buy {name} while you think. We confirm the hold on WhatsApp, with a small deposit that comes back to you if you decide against it.</p>
      <ContactForm
        target="holds"
        stoneSlug={slug}
        submitLabel="Hold this stone"
        doneTitle="Held for you"
        doneText="We'll message you on WhatsApp to confirm the hold and the deposit. The 48 hours start when we confirm."
        idPrefix="hold"
      />
    </div>
  );
}

/** Phone only: price and the two things people do first, always in reach. */
export function BottomBar({ slug, price }: { slug: string; price: string }) {
  useEffect(() => {
    document.body.dataset.bar = "1";
    return () => {
      delete document.body.dataset.bar;
    };
  }, []);
  return (
    <div className={styles.bar}>
      <p className="num">{price}</p>
      <a href="#hold" className="button quiet">Hold</a>
      <button type="button" className="button" onClick={() => openTalk({ stoneSlug: slug })}>Talk to us</button>
    </div>
  );
}
