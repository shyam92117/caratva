import Link from "next/link";
import styles from "./Houses.module.css";

/** Seven houses, sized by how central each is: natural diamonds largest, imitation smallest. */
const houses = [
  { id: "natural", name: "Natural diamonds", deva: "हीरा", note: "Mined, certified, cut in Surat and Mumbai", href: "/stones?house=natural", img: "round-white" },
  { id: "lab", name: "Laboratory-grown diamonds", deva: "प्रयोगशाला हीरा", note: "The same crystal, grown in weeks", href: "/stones?house=laboratory-grown", img: "oval-white" },
  { id: "gem", name: "Astrology gems", deva: "ग्रह रत्न", note: "Natural, untreated navaratna by the ratti", href: "/stones?house=gem", img: "oval-sapphire" },
  { id: "rare", name: "Rare stones", deva: "दुर्लभ", note: "Fancy colours and unheated gems", href: null, img: "oval-pink" },
  { id: "heritage", name: "Heritage", deva: "परम्परा", note: "Each state's signature pieces", href: null, img: "oval-ruby" },
  { id: "vault", name: "The vault", deva: "तिजोरी", note: "By invitation", href: "/#vault", img: null },
  { id: "imitation", name: "Chhavi", deva: "छवि", note: "Imitation jewellery, labelled as such", href: null, img: "pearl" },
] as const;

export function Houses() {
  return (
    <section className="section wrap" aria-labelledby="houses-title">
      <h2 id="houses-title" className="title">Seven houses</h2>
      <p className="lede">Each house keeps one kind of stone and its own colours, so you always know where you are.</p>
      <ul className={styles.grid}>
        {houses.map((h) => {
          const body = (
            <>
              {h.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/stones/${h.img}.webp`} alt="" width={640} height={640} loading="lazy" className={styles.img} />
              )}
              <span className={styles.text}>
                <span className={`deva ${styles.deva}`} lang="hi">{h.deva}</span>
                <span className={styles.name}>{h.name}</span>
                <span className={styles.note}>{h.note}</span>
                {!h.href && <span className={styles.soon}>Opens later</span>}
              </span>
            </>
          );
          return (
            <li key={h.id} className={styles.house} data-h={h.id}>
              {h.href ? <Link href={h.href}>{body}</Link> : <div>{body}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
