"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { factsLine, rupeesShort, withGst } from "@/lib/format";
import { stoneOfTheDay } from "@/lib/stones";
import type { Stone } from "@/lib/types";
import styles from "./StoneOfTheDay.module.css";

/** Time left until midnight in India, as "7 h 12 min". */
function untilMidnightIST(now = new Date()) {
  const ist = new Date(now.getTime() + (5.5 * 60 + now.getTimezoneOffset()) * 60000);
  const mins = 24 * 60 - (ist.getHours() * 60 + ist.getMinutes());
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}

function story(s: Stone) {
  if (s.house === "gem") return `${!s.treatment || s.treatment === "None" ? "Untreated" : s.treatment}, from ${s.origin}, cut in ${s.cutIn}. Traditionally the stone of ${s.graha}.`;
  return `From ${s.origin}, cut in ${s.cutIn}${s.daysToCut ? ` over ${s.daysToCut} days` : ""}.`;
}

export function StoneOfTheDay() {
  const [stone, setStone] = useState<Stone | null>(null);
  const [left, setLeft] = useState("");

  useEffect(() => {
    const update = () => {
      setStone(stoneOfTheDay());
      setLeft(untilMidnightIST());
    };
    update();
    const t = setInterval(update, 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className={styles.section} aria-labelledby="today-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.cushion}>
          {stone && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/stones/${stone.image}.webp`} alt={`${stone.kind}, ${stone.carat} carat`} width={640} height={640} />
          )}
        </div>
        <div>
          <h2 id="today-title" className="title">Stone of the day</h2>
          {stone ? (
            <>
              <p className={styles.kind}>{stone.kind}, {stone.carat} ct</p>
              <p className={styles.story}>{story(stone)}</p>
              <p className={styles.facts}>{factsLine(stone)}</p>
              <p className={`num ${styles.price}`}>{rupeesShort(withGst(stone.price).total)} <span>including GST</span></p>
              <div className={styles.actions}>
                <Link href={`/stones/${stone.slug}`} className="button">See this stone</Link>
              </div>
              <p className={`num ${styles.next}`} aria-live="off">Next stone in {left}</p>
            </>
          ) : (
            <p className={styles.story}>Choosing today&rsquo;s stone…</p>
          )}
        </div>
      </div>
    </section>
  );
}
