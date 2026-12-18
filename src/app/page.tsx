import { JewelBox } from "@/components/JewelBox";
import { Commission } from "@/components/Commission";
import styles from "./page.module.css";

const craft = [
  {
    verb: "We find",
    deva: "खोज",
    text: "A stone that matches your skin, your story and the size of your ambition, found through cutters and dealers from Surat and Jaipur to Antwerp and Colombo. If it exists, we will put it in your hand.",
  },
  {
    verb: "We mine",
    deva: "खनन",
    text: "When the stone you want isn't on any market, we go to the source: the gem mines of Sri Lanka, Myanmar and Colombia. Rough is chosen with you and cut to your piece, never the other way round.",
  },
  {
    verb: "We create",
    deva: "सृजन",
    text: "Drawn for you, modelled in wax, then raised by hand by master karigars at our bench in Mumbai, with every hour recorded. The finished piece leaves the atelier once, and only to you.",
  },
];

const sittings = [
  { name: "The first sitting", text: "At our salon, in your home, or by private video. We listen far more than we show." },
  { name: "The sketch", text: "Drawn for you in gold line and colour, revised until it is unmistakably yours." },
  { name: "The hunt for the stone", text: "You see the candidates in person or under a live loupe. Nothing is cut until you choose." },
  { name: "At the bench", text: "Wax, casting, setting and polish, with photographs from the bench along the way." },
  { name: "The unveiling", text: "Delivered by hand, with its certificates, its sketches and its maker's signature in the ledger." },
];

export default function Home() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="hero-title" id="box">
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <p className={`deva ${styles.heroDeva}`} lang="hi">एक ही बार</p>
            <h1 id="hero-title" className={styles.heroTitle}>Made once. Owned by one.</h1>
            <p className={styles.heroLede}>Six compartments, six pieces that do not exist yet. Each is made only to order, for one owner, and never made again.</p>
            <p className={styles.heroHint}>Choose a compartment to look closer.</p>
          </div>
          <JewelBox />
        </div>
      </section>

      <section className="section wrap" aria-labelledby="craft-title" id="craft">
        <h2 id="craft-title" className="title">We find. We mine. We create.</h2>
        <p className="lede">Most jewellers sell from what they have. We begin with what you want, and go as far as it takes.</p>
        <div className={styles.craft}>
          {craft.map((c) => (
            <article key={c.verb} className={`glass ${styles.craftCard}`}>
              <p className={`deva ${styles.craftDeva}`} lang="hi">{c.deva}</p>
              <h3>{c.verb}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="atelier-title" id="atelier">
        <div className={styles.atelier}>
          <div>
            <h2 id="atelier-title" className="title">From sketch to heirloom</h2>
            <p className="lede">Five sittings, a few months, and a piece that carries your name in our ledger for as long as it exists.</p>
            <ul className={styles.promises}>
              <li>Every diamond and gem certified by an independent laboratory</li>
              <li>BIS hallmarked gold, platinum stamped 950</li>
              <li>No catalogue, no second piece, no copies</li>
              <li>Your design is never shown to anyone without your word</li>
            </ul>
          </div>
          <ol className={styles.sittings}>
            {sittings.map((s, i) => (
              <li key={s.name} className="glass">
                <span className={`num ${styles.sittingNum}`}>{i + 1}</span>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="commission-title" id="commission">
        <h2 id="commission-title" className="title">Commission yours</h2>
        <p className="lede">By private sitting only. Tell us where to begin, and the head of the atelier will reach you personally.</p>
        <div className={styles.commission}>
          <Commission />
        </div>
      </section>
    </>
  );
}
