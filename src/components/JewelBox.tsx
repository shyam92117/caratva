"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pieces, type Piece } from "@/lib/pieces";
import { Sketch } from "./Sketch";
import { Zoom } from "./Zoom";
import styles from "./JewelBox.module.css";
import { Jewel3D } from "./Jewel3D";
import { Spin } from "./Spin";
import { SPINS } from "@/lib/spins";
import { MODELS } from "@/lib/jewels3d/ids";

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
  const [view, setView] = useState<"case" | "out">("case");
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
    stage.current?.dispatchEvent(new Event("caratva:reset"));
    phaseRef.current = "turning";
    setPhase("turning");
  }, []);

  useEffect(() => {
    const el = casket.current!;
    const s = stage.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // With reduced motion the casket never moves by itself; it still follows the
    // mouse, turns when dragged and opens when asked, since those are the visitor's own actions.
    let spin = reduce ? -24 : -35;
    let tilt = -16;
    let raf = 0;
    let last = performance.now();
    const born = last;
    let touched = false;
    let autoOpened = false;
    let hovering = false;
    let anchor = 0; // spin at which the pointer's current position maps to the casket's current angle
    let openTurn = 0; // extra turn given to the open casket by dragging
    let drag: { x: number; start: number; moved: boolean } | null = null;
    let suppressClick = false;
    const pointer = { x: 0.5, y: 0.5 };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = phaseRef.current;
      if (p === "turning") {
        if (hovering) {
          // The casket follows the mouse all the way round: across the stage is a full turn.
          const target = anchor + (pointer.x - 0.5) * 360;
          spin += (target - spin) * 0.12;
          tilt += (-16 + (pointer.y - 0.5) * -34 - tilt) * 0.1;
        } else {
          if (!reduce) spin += 22 * dt;
          tilt += (-16 - tilt) * 0.05;
        }
        // After one slow turn on its own, the casket settles and opens, once.
        if (!reduce && !autoOpened && !openedOnce.current && !touched && now - born > 9000) {
          autoOpened = true;
          open();
        }
      } else {
        // Face the viewer (plus any turn you've dragged in), sway gently with the mouse.
        const front = Math.round((spin - openTurn) / 360) * 360;
        const sway = hovering ? (pointer.x - 0.5) * 24 : 0;
        const target = front + openTurn + sway;
        spin += (target - spin) * 0.08;
        tilt += (-50 + (hovering ? (pointer.y - 0.5) * 18 : 0) - tilt) * 0.06;
        if (p === "settling" && Math.abs(target - spin) < 4) {
          phaseRef.current = "open";
          setPhase("open");
        }
      }
      el.style.setProperty("--spin", `${spin}deg`);
      el.style.setProperty("--tilt", `${tilt}deg`);
      raf = requestAnimationFrame(tick);
    };

    const local = (e: PointerEvent) => {
      const r = s.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const l = local(e);
      pointer.x = l.x;
      pointer.y = l.y;
      anchor = spin - (l.x - 0.5) * 360;
      hovering = true;
      touched = true;
    };
    const leave = () => {
      hovering = false;
    };
    const move = (e: PointerEvent) => {
      const l = local(e);
      pointer.x = l.x;
      pointer.y = l.y;
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) drag.moved = true;
      if (!drag.moved) return;
      if (phaseRef.current === "turning") {
        // Dragging (or swiping on a phone) turns it; the mouse-follow picks up from here.
        spin = drag.start + dx * 0.6;
        anchor = spin - (pointer.x - 0.5) * 360;
      } else {
        openTurn = drag.start + dx * 0.6;
      }
    };
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(`.${styles.controls}`)) return;
      touched = true;
      drag = { x: e.clientX, start: phaseRef.current === "turning" ? spin : openTurn, moved: false };
    };
    const up = () => {
      if (drag?.moved) suppressClick = true;
      drag = null;
    };
    // A drag that ends over a compartment shouldn't also open it.
    const click = (e: MouseEvent) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    };
    const reset = () => {
      openTurn = 0;
    };

    s.addEventListener("pointerenter", enter);
    s.addEventListener("pointerleave", leave);
    s.addEventListener("pointerdown", down);
    s.addEventListener("click", click, true);
    s.addEventListener("caratva:reset", reset);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      s.removeEventListener("pointerenter", enter);
      s.removeEventListener("pointerleave", leave);
      s.removeEventListener("pointerdown", down);
      s.removeEventListener("click", click, true);
      s.removeEventListener("caratva:reset", reset);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [open]);

  const origin = useRef<DOMRect | null>(null);
  const show = useCallback((i: number, from?: Element | null) => {
    origin.current = from?.getBoundingClientRect() ?? null;
    setChosen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  // The piece pops out of its compartment and flies up into the pane.
  useEffect(() => {
    if (chosen === null || !origin.current) return;
    const from = origin.current;
    origin.current = null;
    const img = dialog.current?.querySelector<HTMLElement>("[data-pop]");
    if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = img.getBoundingClientRect();
    if (!to.width) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const k = from.width / to.width;
    img.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(-6deg)`, filter: "brightness(1.4)" },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 60}px) scale(${(k + 1) / 2}) rotate(3deg)`, filter: "brightness(1.2)", offset: 0.55 },
        { transform: "none", filter: "none" },
      ],
      { duration: 900, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" },
    );
  }, [chosen]);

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
                      onClick={(e) => show(i, e.currentTarget.querySelector("img"))}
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
              <span className={styles.hint}><span className={styles.hintMouse}>or move your mouse across it to turn it</span><span className={styles.hintTouch}>or swipe to turn it</span></span>
            </>
          )}
        </div>
      </div>

      <dialog ref={dialog} className={styles.pane} aria-labelledby="piece-name" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        {piece && (() => {
          const specs = (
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
          );
          return (
          <div className={`glass ${styles.paneInner}`} key={piece.id}>
            <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" /></svg>
            </button>
            <div className={styles.paneArt}>
              {piece.photo && (
                <div className={styles.views} role="group" aria-label="How to look at it">
                  <button type="button" aria-pressed={view === "case"} onClick={() => setView("case")}>In the case</button>
                  <button type="button" aria-pressed={view === "out"} onClick={() => setView("out")}><span className={styles.wideOnly}>Out of the case, in 3D</span><span className={styles.phoneOnly}>Out of the case</span></button>
                </div>
              )}
              <div data-pop className={styles.viewer}>
                {view === "out" && SPINS[piece.id] ? (
                  <Spin id={piece.id} set={SPINS[piece.id]} label={piece.name} />
                ) : view === "out" && (MODELS as readonly string[]).includes(piece.id) ? (
                  <Jewel3D id={piece.id} label={piece.name} />
                ) : piece.photo ? (
                  <Zoom label={piece.name}>
                    <PieceImage piece={piece} draw uid={`p-${piece.id}`} label={`${piece.name}, ${piece.kind.toLowerCase()}: ${piece.line}`} />
                  </Zoom>
                ) : (
                  <PieceImage piece={piece} draw uid={`p-${piece.id}`} label={`${piece.name}, ${piece.kind.toLowerCase()}: ${piece.line}`} />
                )}
              </div>
              {view === "out" && <p className={styles.turnHint}>{SPINS[piece.id]?.flip ? (<><span className={styles.hintMouse}>Drag sideways to turn it, up or down to turn it over</span><span className={styles.hintTouch}>Swipe sideways to turn it, up or down to turn it over</span></>) : (<><span className={styles.hintMouse}>Drag to turn it in the light</span><span className={styles.hintTouch}>Swipe to turn it in the light</span></>)}</p>}
              <p className={styles.note}>{piece.photo ? "Design concept. Your piece is made to order." : "Atelier sketch. Your piece is drawn again, for you, at the first sitting."}</p>
            </div>
            <div className={styles.paneText}>
              <p className={`deva ${styles.deva}`} lang="hi">{piece.deva}</p>
              <h2 id="piece-name">{piece.name}</h2>
              <p className={styles.edition}>{piece.kind}. One of one, made once and never repeated.</p>
              <p className={styles.line}>{piece.line}</p>
              <details className={styles.story}>
                <summary>
                  <span className={styles.wideOnly}>The story of this piece</span>
                  <span className={styles.phoneOnly}>The story, stones and making</span>
                </summary>
                <p>{piece.story}</p>
                <div className={styles.specsPhone}>{specs}</div>
              </details>
              <div className={styles.specsWide}>{specs}</div>
              <div className={styles.buy}>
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
                  <span className={styles.wideOnly}>Commission this piece</span>
                  <span className={styles.phoneOnly}>Commission it</span>
                </a>
                <div className={styles.stepper}>
                  <button type="button" className="button glassy" onClick={() => step(-1)} aria-label="Previous piece">‹</button>
                  <span className="num">{(chosen ?? 0) + 1} of {pieces.length}</span>
                  <button type="button" className="button glassy" onClick={() => step(1)} aria-label="Next piece">›</button>
                </div>
              </div>
              </div>
            </div>
          </div>
          );
        })()}
      </dialog>
    </>
  );
}
