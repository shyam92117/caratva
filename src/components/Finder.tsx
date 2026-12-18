"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { clarityScale, colourScale, gradeMeaning, isSweetSpot } from "@/lib/grades";
import { houseLabel, rupees, rupeesShort, shapeLabel, weightLine, withGst } from "@/lib/format";
import { stones } from "@/lib/stones";
import type { House, Shape, Stone } from "@/lib/types";
import { ShapeIcon } from "./ShapeIcon";
import styles from "./Finder.module.css";

const houses: House[] = ["natural", "laboratory-grown", "gem"];
const shapes: Shape[] = ["round", "oval", "princess", "emerald", "pear", "cushion"];
const grahas = ["Surya", "Chandra", "Mangal", "Budh", "Guru", "Shani"];

type Sort = "price-asc" | "price-desc" | "carat-desc";

export function Finder() {
  const params = useSearchParams();
  const router = useRouter();
  const house = (houses.includes(params.get("house") as House) ? params.get("house") : "natural") as House;
  const inHouse = useMemo(() => stones.filter((s) => s.house === house), [house]);
  const maxPrice = Math.max(...inHouse.map((s) => s.price));

  const [shapePick, setShapePick] = useState<Shape[]>([]);
  const [minCt, setMinCt] = useState(0);
  const [maxCt, setMaxCt] = useState(10);
  const [budget, setBudget] = useState<number | null>(null);
  const [colours, setColours] = useState<string[]>([]);
  const [clarities, setClarities] = useState<string[]>([]);
  const [graha, setGraha] = useState<string | null>(null);
  const [sweet, setSweet] = useState(false);
  const [sort, setSort] = useState<Sort>("price-asc");
  const [explain, setExplain] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const reset = () => {
    setShapePick([]);
    setMinCt(0);
    setMaxCt(10);
    setBudget(null);
    setColours([]);
    setClarities([]);
    setGraha(null);
    setSweet(false);
  };

  const switchHouse = (h: House) => {
    reset();
    setCompare([]);
    router.replace(`/stones?house=${h}`, { scroll: false });
  };

  const toggle = <T,>(list: T[], v: T, set: (x: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const results = useMemo(() => {
    const cap = budget ?? Infinity;
    const r = inHouse.filter(
      (s) =>
        (!shapePick.length || shapePick.includes(s.shape)) &&
        s.carat >= minCt &&
        s.carat <= maxCt &&
        s.price <= cap &&
        (!colours.length || colours.includes(s.colour)) &&
        (!clarities.length || clarities.includes(s.clarity)) &&
        (!graha || s.graha === graha) &&
        (!sweet || isSweetSpot(s.colour, s.clarity)),
    );
    return r.sort((a, b) => (sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : b.carat - a.carat));
  }, [inHouse, shapePick, minCt, maxCt, budget, colours, clarities, graha, sweet, sort]);

  const compared = compare.map((slug) => stones.find((s) => s.slug === slug)!).filter(Boolean);
  const isDiamond = house !== "gem";

  return (
    <div data-house={house} className={styles.root}>
      <div className="wrap">
        <h1 className={styles.title}>{houseLabel[house]}</h1>
        <div className={styles.tabs} role="tablist" aria-label="House">
          {houses.map((h) => (
            <button key={h} role="tab" type="button" aria-selected={h === house} onClick={() => switchHouse(h)}>
              {houseLabel[h]}
            </button>
          ))}
        </div>
        {house === "laboratory-grown" && <p className={styles.note}>Laboratory-grown diamonds are shown on their own, never mixed with natural diamonds.</p>}

        <div className={styles.layout}>
          <button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} aria-controls="filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            {filtersOpen ? "Hide filters" : "Filter by shape, weight, budget and grade"}
          </button>
          <aside id="filters" className={styles.filters} data-open={filtersOpen} aria-label="Filters">
            <fieldset>
              <legend>Shape</legend>
              <div className={styles.shapes}>
                {shapes.map((s) => (
                  <button key={s} type="button" aria-pressed={shapePick.includes(s)} onClick={() => toggle(shapePick, s, setShapePick)}>
                    <ShapeIcon shape={s} />
                    <span>{shapeLabel[s]}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>
                Weight <output className="num">{minCt.toFixed(2)} to {maxCt >= 10 ? "any" : maxCt.toFixed(2)} ct</output>
              </legend>
              <label className={styles.rangeLabel}>
                From
                <input type="range" min={0} max={10} step={0.1} value={minCt} onChange={(e) => setMinCt(Math.min(Number(e.target.value), maxCt))} />
              </label>
              <label className={styles.rangeLabel}>
                Up to
                <input type="range" min={0} max={10} step={0.1} value={maxCt} onChange={(e) => setMaxCt(Math.max(Number(e.target.value), minCt))} />
              </label>
            </fieldset>

            <fieldset>
              <legend>
                Budget <output className="num">{budget === null ? "any" : `up to ${rupeesShort(budget)}`}</output>
              </legend>
              <input type="range" aria-label="Budget, before GST" min={20000} max={maxPrice} step={1000} value={budget ?? maxPrice} onChange={(e) => setBudget(Number(e.target.value) >= maxPrice ? null : Number(e.target.value))} />
            </fieldset>

            {isDiamond ? (
              <>
                <fieldset>
                  <legend>Colour</legend>
                  <div className={styles.scale}>
                    {colourScale.map((c) => (
                      <button key={c} type="button" aria-pressed={colours.includes(c)} onClick={() => { toggle(colours, c, setColours); setExplain(c); }}>
                        {c}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Clarity</legend>
                  <div className={styles.scale}>
                    {clarityScale.map((c) => (
                      <button key={c} type="button" aria-pressed={clarities.includes(c)} onClick={() => { toggle(clarities, c, setClarities); setExplain(c); }}>
                        {c}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <p className={styles.explain} aria-live="polite">
                  {explain ? <><strong>{explain}:</strong> {gradeMeaning[explain]}</> : "Tap a grade to see what it means."}
                </p>
                <button type="button" className={styles.sweet} aria-pressed={sweet} onClick={() => setSweet(!sweet)}>
                  Show me the sweet spot
                  <span>Stones that look the same to the eye as the top grades, for less: F to H colour, VS clarity.</span>
                </button>
              </>
            ) : (
              <fieldset>
                <legend>Graha</legend>
                <div className={styles.scale}>
                  {grahas.map((g) => (
                    <button key={g} type="button" aria-pressed={graha === g} onClick={() => setGraha(graha === g ? null : g)}>
                      {g}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <button type="button" className={styles.reset} onClick={reset}>Clear filters</button>
          </aside>

          <div>
            <div className={styles.bar}>
              <p className="num" aria-live="polite">{results.length} {results.length === 1 ? "stone" : "stones"}</p>
              <label>
                <span className="visually-hidden">Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by">
                  <option value="price-asc">Price, low to high</option>
                  <option value="price-desc">Price, high to low</option>
                  <option value="carat-desc">Weight, largest first</option>
                </select>
              </label>
            </div>

            {results.length === 0 ? (
              <div className={styles.empty}>
                <p>No stone matches all of these. Widen the weight or the budget, or clear the filters.</p>
                <button type="button" className="button quiet" onClick={reset}>Clear filters</button>
              </div>
            ) : (
              <ul className={styles.results}>
                {results.map((s) => (
                  <Card key={s.slug} s={s} checked={compare.includes(s.slug)} full={compare.length >= 4} onCompare={() => toggle(compare, s.slug, setCompare)} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {compare.length > 0 && (
        <div className={styles.tray} role="region" aria-label="Compare">
          <p className="num">{compare.length} of 4 chosen to compare</p>
          <button type="button" className="button" disabled={compare.length < 2} onClick={() => dialog.current?.showModal()}>
            Compare side by side
          </button>
          <button type="button" className="button quiet" onClick={() => setCompare([])}>Clear</button>
        </div>
      )}

      <dialog ref={dialog} className={styles.compare} aria-labelledby="compare-title" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className={styles.compareInner}>
          <h2 id="compare-title">Side by side</h2>
          <button type="button" className={styles.close} aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
          <div className={styles.compareScroll}>
            <table>
              <thead>
                <tr>
                  <td />
                  {compared.map((s) => (
                    <th key={s.slug} scope="col">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/stones/${s.image}.webp`} alt="" width={120} height={120} />
                      {s.kind}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {([
                  ["Weight", (s: Stone) => weightLine(s)],
                  ["Shape", (s: Stone) => shapeLabel[s.shape]],
                  ["Colour", (s: Stone) => s.colour],
                  ["Clarity", (s: Stone) => s.clarity],
                  ["Report", (s: Stone) => `${s.lab} ${s.reportNo}`],
                  ["Price", (s: Stone) => rupees(s.price)],
                  ["Price per carat", (s: Stone) => rupees(s.price / s.carat)],
                ] as const).map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {compared.map((s) => (
                      <td key={s.slug} className="num">{get(s)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Card({ s, checked, full, onCompare }: { s: Stone; checked: boolean; full: boolean; onCompare: () => void }) {
  return (
    <li className={styles.card}>
      <Link href={`/stones/${s.slug}`} className={styles.cardLink}>
        <span className={styles.cardImg}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/stones/${s.image}.webp`} alt="" width={640} height={640} loading="lazy" />
        </span>
        <span className={styles.cardName}>{s.kind}, {weightLine(s)}</span>
        <span className={styles.cardFacts}>
          {shapeLabel[s.shape]}, {s.colour}, {s.clarity}
        </span>
        <span className={`num ${styles.cardPrice}`}>{rupeesShort(withGst(s.price).total)}</span>
        <span className={styles.cardShip}>Ships in {s.shipsInDays} days</span>
      </Link>
      <label className={styles.cmp}>
        <input type="checkbox" checked={checked} disabled={!checked && full} onChange={onCompare} />
        Compare
      </label>
    </li>
  );
}
