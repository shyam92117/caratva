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
    return <img src={src} alt={label ?? ""} className={well ? styles.wellPhoto : styles.photo} width={well ? 520 : 1024} height={well ? 476 : 1024} draggable={false} />;
  }
  return <Sketch id={piece.id} draw={draw} uid={uid} label={label} />;
}

type Phase = "turning" | "settling" | "open";

/**
 * An antique carved casket in real 3D. It revolves slowly, settles facing you,
 * and lifts its lid on a hinge to show six velvet compartments. While closed it
 * can be turned by dragging. A chosen piece floats forward into a glass pane.
 */
export function JewelBox() {
  const stage = useRef<HTMLDivElement>(null);
  const casket = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>("turning");
  const phaseRef = useRef<Phase>("turning");
  const openedOnce = useRef(false);
  const [chosen, setChosen] = useState<number | null>(null);

  const open = useCallback(() => {
    if (phaseRef.current === "turning") {
      openedOnce.current = true;
      phaseRef.current = "settling";
      setPhase("settling");
    }
  }, []);
  const close = useCallback(() => {
    phaseRef.current = "turning";
    setPhase("turning");
  }, []);

  useEffect(() => {
    const el = casket.current!;
    const s = stage.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // With reduced motion the casket never moves by itself; it still turns when
    // dragged and still opens when asked, since those are the visitor's own actions.
    let spin = reduce ? -24 : -35;
    let tilt = -16;
    let raf = 0;
    let last = performance.now();
    const born = last;
    let held = false;
    let autoOpened = false;
    let drag: { x: number; spin: number } | null = null;
    let velocity = 0;
    const pointer = { x: 0, y: 0 };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = phaseRef.current;
      if (p === "turning") {
        if (!drag) {
          const idle = reduce ? 0 : 22;
          spin += (Math.abs(velocity) > idle ? velocity : idle) * dt;
          velocity *= 0.94;
        }
        tilt += (-16 - tilt) * 0.05;
        // After one slow turn on its own, the casket settles and opens.
        if (!reduce && !autoOpened && !openedOnce.current && !drag && !held && now - born > 9000) {
          autoOpened = true;
          open();
        }
      } else {
        // Settle to face the viewer, then the lid lifts.
        const target = Math.round(spin / 360) * 360 + pointer.x * 10;
        spin += (target - spin) * 0.06;
        tilt += (-50 + pointer.y * 6 - tilt) * 0.05;
        if (p === "settling" && Math.abs(target - spin) < 4) {
          phaseRef.current = "open";
          setPhase("open");
        }
      }
      el.style.setProperty("--spin", `${spin}deg`);
      el.style.setProperty("--tilt", `${tilt}deg`);
      raf = requestAnimationFrame(tick);
    };

    const down = (e: PointerEvent) => {
      if (phaseRef.current !== "turning" || (e.target as HTMLElement).closest("button")) return;
      drag = { x: e.clientX, spin };
      held = true;
      s.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
      if (!drag) return;
      const next = drag.spin + (e.clientX - drag.x) * 0.45;
      velocity = (next - spin) * 30;
      spin = next;
    };
    const up = () => {
      drag = null;
    };

    s.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      s.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [open]);

  const show = useCallback((i: number) => {
    setChosen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const d = dialog.current!;
    const onClose = () => setChosen(null);
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  const piece = chosen === null ? null : pieces[chosen];
  const step = (by: number) => setChosen((c) => (c === null ? 0 : (c + by + pieces.length) % pieces.length));
  const isOpen = phase === "open";

  return (
    <>
      <div ref={stage} className={styles.stage} data-focus={chosen !== null} data-phase={phase}>
        <div className={styles.scene}>
          <div ref={casket} className={styles.casket} data-open={isOpen}>
            <div className={`${styles.face} ${styles.shadow}`} aria-hidden />
            <div className={`${styles.face} ${styles.front}`} aria-hidden />
            <div className={`${styles.face} ${styles.back}`} aria-hidden />
            <div className={`${styles.face} ${styles.right}`} aria-hidden />
            <div className={`${styles.face} ${styles.left}`} aria-hidden />
            <div className={`${styles.face} ${styles.tray}`}>
              <ul className={styles.grid} aria-label="The six compartments">
                {pieces.map((p, i) => (
                  <li key={p.id} style={{ ["--i" as string]: i }}>
                    <button
                      type="button"
                      className={styles.well}
                      onClick={() => show(i)}
                      aria-haspopup="dialog"
                      aria-label={`${p.name}, ${p.kind.toLowerCase()}`}
                      tabIndex={isOpen ? 0 : -1}
                    >
                      <span className={styles.piece}>
                        <PieceImage piece={p} uid={`w-${p.id}`} well />
                      </span>
                      <span className={styles.plate}>{p.short}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.lid} aria-hidden>
              <div className={`${styles.face} ${styles.lidTop}`} />
              <div className={`${styles.face} ${styles.lidLining}`} />
              <div className={`${styles.face} ${styles.lidFront}`} />
              <div className={`${styles.face} ${styles.lidBack}`} />
              <div className={`${styles.face} ${styles.lidRight}`} />
              <div className={`${styles.face} ${styles.lidLeft}`} />
            </div>
          </div>
        </div>
        <div className={styles.controls}>
          {isOpen ? (
            <button type="button" className="button glassy" onClick={close}>Close the casket</button>
          ) : (
            <>
              <button type="button" className="button" onClick={open}>Open the casket</button>
              <span className={styles.hint}>or drag to turn it</span>
            </>
          )}
        </div>
      </div>

      <dialog ref={dialog} className={styles.pane} aria-labelledby="piece-name" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        {piece && (
          <div className={`glass ${styles.paneInner}`} key={piece.id}>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close">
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
                  href="#commission"
                  className="button"
                  onClick={() => {
                    try {
                      sessionStorage.setItem("caratva-piece", piece.id);
                    } catch {}
                    window.dispatchEvent(new CustomEvent("caratva:piece", { detail: piece.id }));
                    dialog.current?.close();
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
