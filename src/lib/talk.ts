"use client";

export type TalkDetail = { stoneSlug?: string; message?: string; channel?: Channel };
export type Channel = "whatsapp" | "video" | "visit";

/** Opens the concierge from anywhere, with the stone or design already attached. */
export function openTalk(detail: TalkDetail = {}) {
  window.dispatchEvent(new CustomEvent<TalkDetail>("caratva:talk", { detail }));
}
