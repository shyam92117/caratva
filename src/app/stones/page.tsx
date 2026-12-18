import type { Metadata } from "next";
import { Suspense } from "react";
import { Finder } from "@/components/Finder";

export const metadata: Metadata = {
  title: "Find your stone",
  description: "Natural diamonds, laboratory-grown diamonds and natural astrology gems, filtered by shape, weight, budget and grade, each with its report.",
};

export default function StonesPage() {
  return (
    <Suspense fallback={<p className="wrap section">Opening the stones…</p>}>
      <Finder />
    </Suspense>
  );
}
