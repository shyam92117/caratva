"use client";

/** Opens the commission form with the wedding already chosen as the occasion. */
export function WeddingCta() {
  return (
    <a
      href="#commission"
      className="button"
      onClick={() => window.dispatchEvent(new CustomEvent("caratva:occasion", { detail: "A wedding" }))}
    >
      Begin the wedding sitting
    </a>
  );
}
