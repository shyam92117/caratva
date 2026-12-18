import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStone, stones } from "@/lib/stones";
import { factsLine, houseLabel, ratti, rupees, rupeesShort, shapeLabel, withGst } from "@/lib/format";
import { StoneView } from "@/components/stone/StoneView";
import { BottomBar, Grade, HoldPanel } from "@/components/stone/StoneActions";
import { TalkButton } from "@/components/TalkButton";
import styles from "./stone.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return stones.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getStone((await params).slug);
  if (!s) return {};
  return {
    title: `${s.kind}, ${s.carat} ct ${shapeLabel[s.shape].toLowerCase()}`,
    description: `${factsLine(s)}. Report, story and price line by line.`,
  };
}

const promises = ["15-day returns on ready pieces", "Lifetime exchange", "Written buyback on natural diamonds", "Insured delivery with OTP handover"];

export default async function StonePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getStone((await params).slug);
  if (!s) notFound();
  const p = withGst(s.price);
  const name = `this ${s.kind.toLowerCase()}`;
  const coinPx = 20 * 6; // ₹1 coin is 20 mm; drawn at 6 px per mm
  const sample = s.reportNo.startsWith("SAMPLE");

  return (
    <div data-house={s.house} className={styles.page}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.media}>
          <StoneView image={s.image} alt={`${s.kind}, ${s.carat} carat, ${shapeLabel[s.shape].toLowerCase()}`} />
        </div>

        <div className={styles.info}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href={`/stones?house=${s.house}`}>{houseLabel[s.house]}</Link>
          </nav>
          <h1 className={styles.title}>
            {s.kind}, {s.carat} ct {shapeLabel[s.shape].toLowerCase()}
          </h1>
          <p className={styles.facts}>{factsLine(s)}</p>
          <div className={styles.grades}>
            {s.house === "gem" && <Grade label="Weight" value={`${ratti(s.carat)} ratti`} />}
            <Grade label="Colour" value={s.colour} />
            <Grade label="Clarity" value={s.clarity} />
            {s.cut && <Grade label="Cut" value={s.cut} />}
            {s.treatment && <Grade label="Treatment" value={s.treatment} />}
          </div>

          <section aria-labelledby="story-title" className={styles.block}>
            <h2 id="story-title">Its story</h2>
            <p>
              {s.house === "laboratory-grown"
                ? `Grown in Surat and cut there${s.daysToCut ? ` in ${s.daysToCut} days` : ""}. Chemically and optically a diamond; its report says laboratory-grown, and so do we.`
                : `From ${s.origin}, cut in ${s.cutIn}${s.daysToCut ? ` over ${s.daysToCut} days` : ""}.${s.graha ? ` Traditionally the stone of ${s.graha}.` : ""} The cutter's name and photo come with the real stone.`}
            </p>
          </section>

          <section aria-labelledby="price-title" className={styles.block}>
            <h2 id="price-title">Price, broken up</h2>
            <table className={`num ${styles.price}`}>
              <tbody>
                <tr><th scope="row">The stone</th><td>{rupees(p.price)}</td></tr>
                <tr><th scope="row">GST (3%)</th><td>{rupees(p.gst)}</td></tr>
                <tr className={styles.total}><th scope="row">Total, loose stone</th><td>{rupees(p.total)}</td></tr>
              </tbody>
            </table>
            <p className={styles.small}>Setting it in gold adds metal at the day&rsquo;s rate and a making charge, shown line by line when you choose a setting. Ships in {s.shipsInDays} days, insured.</p>
          </section>

          <section aria-labelledby="size-title" className={styles.block}>
            <h2 id="size-title">Size on you</h2>
            <div className={styles.size}>
              <svg viewBox={`0 0 ${coinPx * 2 + 60} ${coinPx + 40}`} width="100%" style={{ maxWidth: 340 }} aria-hidden>
                <circle cx={coinPx / 2 + 10} cy={coinPx / 2 + 20} r={coinPx / 2} fill="none" stroke="var(--smoke)" strokeDasharray="4 4" />
                <text x={coinPx / 2 + 10} y={coinPx / 2 + 24} textAnchor="middle" fill="var(--smoke)" fontSize="13">₹1 coin</text>
                <circle cx={coinPx * 1.5 + 50} cy={coinPx / 2 + 20} r={(s.mm * 6) / 2} fill="none" stroke="var(--gold-light)" strokeWidth="2" />
              </svg>
              <p>About {s.mm} mm across, next to a ₹1 coin (20 mm). Sizes on screens vary; your gemologist can send a true-size photo on your own hand&rsquo;s scale.</p>
            </div>
          </section>

          <div className={styles.actions}>
            <TalkButton detail={{ stoneSlug: s.slug, message: "I'd like to see this set in a ring." }} className="button quiet">Put it in a setting</TalkButton>
            <TalkButton detail={{ stoneSlug: s.slug }}>Talk about this stone</TalkButton>
          </div>

          <HoldPanel slug={s.slug} name={name} />

          <ul className={styles.promises} aria-label="Our promises">
            {promises.map((x) => <li key={x}>{x}</li>)}
          </ul>

          <section aria-labelledby="report-title" className={styles.block}>
            <h2 id="report-title">The report</h2>
            <dl className={styles.report}>
              <div><dt>Laboratory</dt><dd>{s.lab}</dd></div>
              <div><dt>Report number</dt><dd className="num">{s.reportNo}</dd></div>
              <div><dt>Origin</dt><dd>{s.origin}</dd></div>
            </dl>
            <p className={styles.small}>{sample ? "This is a sample report number for the preview. Real stones link straight to the lab's own website, so you can check the report yourself." : "Check this report on the lab's own website."}</p>
          </section>
        </div>
      </div>
      <BottomBar slug={s.slug} price={rupeesShort(p.total)} />
    </div>
  );
}
