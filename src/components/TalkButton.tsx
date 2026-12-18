"use client";

import { openTalk, type TalkDetail } from "@/lib/talk";

/** A button that opens the concierge with a stone, a channel or a note attached. */
export function TalkButton({ children, className = "button", detail }: { children: React.ReactNode; className?: string; detail?: TalkDetail }) {
  return (
    <button type="button" className={className} onClick={() => openTalk(detail)}>
      {children}
    </button>
  );
}
