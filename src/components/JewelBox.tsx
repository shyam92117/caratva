"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pieces, type Piece } from "@/lib/pieces";
import { Sketch } from "./Sketch";
import styles from "./JewelBox.module.css";

/** Picture of a piece: its photograph when one exists, otherwise the atelier sketch. */
function PieceImage({ piece, draw, uid, label, well }: { piece: Piece; draw?: boolean; uid: string; label?: string; well?: boolean }) {
  if (piece.photo) {
    const src = well ? piece.photo.replace(".webp", "-well.webp") : piece.photo;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={label ?? ""} className={well ? styles.wellPhoto : styles.photo} width={well ? 520 : 1024} height={well ? 476 : 1024} loading={well ? "eager" : undefined} />;
  }
  return <Sketch id={piece.id} draw={draw} uid={uid} label={label} />;
}

/**
 * One jewellery box, six compartments. The lid opens, each compartment rises as
 * you near it, and a chosen piece floats forward into a glass pane.
 */
export function JewelBox() {
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);

  // The lid lifts by itself a moment after the page settles.
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(t);
  }, []);

  // The box leans gently toward the pointer, as if held in the hands.
  useEffect(() => {
    const el = stage.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      target.x = e.clientX / window.innerWidth - 0.5;
      target.y = e.clientY / window.innerHeight - 0.5;
    };
    const tick = () => {
      now.x += (target.x - now.x) * 0.06;
      now.y += (target.y - now.y) * 0.06;
      el.style.setProperty("--ry", `${now.x * 10}deg`);
      el.style.setProperty("--rx-tilt", `${now.y * -6}deg`);
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const show = useCallback((i: number) => {
    setChosen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  useEffect(() => {
    const d = dialog.current!;
    const onClose = () => setChosen(null);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const piece = chosen === null ? null : pieces[chosen];
  const step = (by: number) => setChosen((c) => (c === null ? 0 : (c + by + pieces.length) % pieces.length));

  return (
    <>
      <div ref={stage} className={styles.stage} data-focus={chosen !== null}>
        <div className={styles.box} data-open={open}>
          <div className={styles.lid} aria-hidden>
            <div className={styles.lidInner}>
              <span className={styles.monogram}>C</span>
            </div>
            <div className={styles.lidOuter}>
              <span className={styles.lidName}>Caratva</span>
            </div>
          </div>
          <div className={styles.tray}>
            <ul className={styles.grid} aria-label="The six compartments">
              {pieces.map((p, i) => (
                <li key={p.id} style={{ ["--i" as string]: i }}>
                  <button type="button" className={styles.well} onClick={() => show(i)} aria-haspopup="dialog" aria-label={`${p.name}, ${p.kind.toLowerCase()}`}>
                    <span className={styles.piece}>
                      <PieceImage piece={p} uid={`w-${p.id}`} well />
                    </span>
                    <span className={styles.plate}>
                      <span className={styles.plateName}>{p.short}</span>
                      <span className={styles.plateKind}>{p.kind}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.front} aria-hidden />
        </div>
        {!open && (
          <button type="button" className={`button glassy ${styles.opener}`} onClick={() => setOpen(true)}>
            Open the box
          </button>
        )}
      </div>

      <dialog ref={dialog} className={styles.pane} aria-labelledby="piece-name" onClick={(e) => e.target === dialog.current && close()}>
        {piece && (
          <div className={`glass ${styles.paneInner}`} key={piece.id}>
            <button type="button" className={styles.close} onClick={close} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
            <div className={styles.paneArt}>
              <PieceImage piece={piece} draw uid={`p-${piece.id}`} label={`${piece.name}, ${piece.kind.toLowerCase()}: ${piece.line}`} />
              <p className={styles.note}>{piece.photo ? "AI design picture. Your piece is made to order." : "Atelier sketch. Your piece is drawn again, for you, at the first sitting."}</p>
            </div>
            <div className={styles.paneText}>
              <p className={`deva ${styles.deva}`} lang="hi">{piece.deva}</p>
              <h2 id="piece-name">{piece.name}</h2>
              <p className={styles.edition}>{piece.kind}. One of one, made once and never repeated.</p>
              <p className={styles.line}>{piece.line}</p>
              <p className={styles.story}>{piece.story}</p>
              <dl className={styles.specs}>
                <div>
                  <dt>Stones</dt>
                  <dd>{piece.stones.map((s) => <span key={s}>{s}</span>)}</dd>
                </div>
                <div>
                  <dt>Metal</dt>
                  <dd>{piece.metal}</dd>
                </div>
                <div>
                  <dt>At the bench</dt>
                  <dd className="num">About {piece.hours.toLocaleString("en-IN")} hours, {piece.weeks}</dd>
                </div>
                <div>
                  <dt>Made yours</dt>
                  <dd>{piece.yours}</dd>
                </div>
              </dl>
              <p className={styles.price}>Price on request</p>
              <div className={styles.actions}>
                <a
                  href={`#commission`}
                  className="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem("caratva-piece", piece.id);
                    } catch {}
                    window.dispatchEvent(new CustomEvent("caratva:piece", { detail: piece.id }));
                    close();
                  }}
                >
                  Commission this piece
                </a>
                <div className={styles.stepper}>
                  <button type="button" className="button glassy" onClick={() => step(-1)} aria-label="Previous piece">‹</button>
                  <span className="num">{(chosen ?? 0) + 1} of {pieces.length}</span>
                  <button type="button" className="button glassy" onClick={() => step(1)} aria-label="Next piece">›</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
