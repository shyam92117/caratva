import { JewelBox } from "@/components/JewelBox";
import { Commission } from "@/components/Commission";
import { WeddingCta } from "@/components/WeddingCta";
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

const wedding = [
  {
    who: "For the bride",
    deva: "वधू",
    text: "The set she will be photographed in for the rest of her life, made as one family of pieces.",
    pieces: ["Rani haar and choker", "Chandbalis or jhumkas", "Maang tikka and matha patti", "Nath", "Bangles and kadas", "Haathphool"],
  },
  {
    who: "For the groom",
    deva: "वर",
    text: "The pieces that finish the sherwani, quieter than hers and just as personal.",
    pieces: ["Kalgi for the safa", "Sherwani buttons", "A signet with the family crest", "A kada", "A brooch for the stole"],
  },
  {
    who: "For the two of you",
    deva: "सात जन्म",
    text: "What you exchange, and what you wear every day after. Made to be worn for a lifetime.",
    pieces: ["Two bands from one bar of gold", "Mangalsutra", "A pair of stones chosen together", "The wedding date engraved inside"],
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

      <section className="section wrap" aria-labelledby="wedding-title" id="wedding">
        <p className={`deva ${styles.weddingDeva}`} lang="hi">विवाह</p>
        <h2 id="wedding-title" className="title">For the bride and the groom, crafted for a lifetime</h2>
        <p className="lede">A wedding is the day a family remembers in gold. We make the bride&rsquo;s set, the groom&rsquo;s pieces and the rings that join them as one story, drawn together from the first sitting, so every piece belongs with the others.</p>
        <div className={styles.wedding}>
          {wedding.map((w) => (
            <article key={w.who} className={`glass ${styles.weddingCard}`}>
              <p className={`deva ${styles.craftDeva}`} lang="hi">{w.deva}</p>
              <h3>{w.who}</h3>
              <p className={styles.weddingText}>{w.text}</p>
              <ul className={styles.weddingList}>
                {w.pieces.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <div className={styles.weddingFoot}>
          <p>Most pieces take ten to twelve weeks at the bench, so begin four to six months before the wedding. A full bridal set takes longer.</p>
          <WeddingCta />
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
