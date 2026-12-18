"use client";

import { useEffect, useState } from "react";
import { openTalk } from "@/lib/talk";
import styles from "./FindYourStone.module.css";

const roots: { state: string; pieces: string }[] = [
  { state: "Maharashtra", pieces: "Kolhapuri saaj, the pearl nath and the thushi choker" },
  { state: "Gujarat", pieces: "Kutchi silverwork, heavy kada and the bridal chudlo" },
  { state: "Rajasthan", pieces: "The borla on the forehead, the aad choker and the bajuband" },
  { state: "Punjab", pieces: "The tikka, the passa and kaleere swinging from the chooda" },
  { state: "West Bengal", pieces: "The chik choker, shakha-pola and the tikli" },
  { state: "Odisha", pieces: "Tarakasi, the silver filigree of Cuttack" },
  { state: "Assam", pieces: "The jonbiri, the gamkharu bangle and the dugdugi" },
  { state: "Telangana", pieces: "Guttapusalu pearl clusters and the satlada" },
  { state: "Tamil Nadu", pieces: "Temple jewellery, the vanki armlet and the oddiyanam" },
  { state: "Kerala", pieces: "The kasu mala of gold coins, the palakka mala and the nagapadam" },
];

/** Two ways in that start with the visitor: their graha gem, and the jewellery of their roots. */
export function FindYourStone() {
  const [birth, setBirth] = useState({ date: "", time: "", place: "" });
  const [error, setError] = useState("");
  const [state, setState] = useState<string | null>(null);

  useEffect(() => {
    try {
      setState(localStorage.getItem("caratva-roots"));
    } catch {}
  }, []);

  function pick(s: string) {
    setState(s);
    try {
      localStorage.setItem("caratva-roots", s);
    } catch {}
  }

  function askReading(e: React.FormEvent) {
    e.preventDefault();
    if (!birth.date || !birth.place.trim()) {
      setError("Add your date and place of birth. Time helps, if you know it.");
      return;
    }
    setError("");
    openTalk({
      channel: "whatsapp",
      message: `Free short graha reading, please. Born ${birth.date}${birth.time ? ` at ${birth.time}` : ""} in ${birth.place.trim()}.`,
    });
  }

  const chosen = roots.find((r) => r.state === state);

  return (
    <section className="section wrap" aria-labelledby="find-title">
      <h2 id="find-title" className="title">Find your stone</h2>
      <p className="lede">Start with yourself rather than with our shelves.</p>
      <div className={styles.cards}>
        <article className={styles.card} data-house="gem" aria-labelledby="graha-title">
          <p className={`deva ${styles.deva}`} lang="hi">ग्रह रत्न</p>
          <h3 id="graha-title">Your graha gem</h3>
          <p className={styles.text}>Share your birth details. A named astrologer on our panel sends you a free short reading: your ruling planets and the gem traditionally linked to each.</p>
          <form onSubmit={askReading} className={styles.form} noValidate>
            <label>
              Date of birth
              <input type="date" value={birth.date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirth({ ...birth, date: e.target.value })} />
            </label>
            <label>
              Time <span className={styles.optional}>(if known)</span>
              <input type="time" value={birth.time} onChange={(e) => setBirth({ ...birth, time: e.target.value })} />
            </label>
            <label className={styles.wide}>
              Place of birth
              <input value={birth.place} placeholder="Town or city" maxLength={60} onChange={(e) => setBirth({ ...birth, place: e.target.value })} />
            </label>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" className="button">Get my free reading</button>
          </form>
          <p className={styles.small}>Gems are traditionally linked to the grahas. We never promise what a stone will do.</p>
        </article>

        <article className={styles.card} data-roots aria-labelledby="roots-title">
          <p className={`deva ${styles.deva}`} lang="hi">मेरी जड़ें</p>
          <h3 id="roots-title">Your roots</h3>
          <p className={styles.text}>Tap your state to see the pieces it is known for.</p>
          <div className={styles.states} role="group" aria-label="Your state">
            {roots.map((r) => (
              <button key={r.state} type="button" aria-pressed={r.state === state} onClick={() => pick(r.state)}>
                {r.state}
              </button>
            ))}
          </div>
          <div className={styles.result} aria-live="polite">
            {chosen ? (
              <p>
                <strong>{chosen.state}:</strong> {chosen.pieces}. Our heritage house opens later; we&rsquo;ll show you these first.
              </p>
            ) : (
              <p className={styles.small}>Your choice stays on this device.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
