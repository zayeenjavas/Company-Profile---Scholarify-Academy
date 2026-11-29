"use client";

import React from "react";

const COVER_PHOTOS = [
  "/images/tryout/tryout-1.jpg",
  "/images/tryout/tryout-2.jpg",
  "/images/tryout/tryout-3.jpg",
  "/images/program-intensif.jpg",
] as const;

const CHIPS = ["UTBK-SNBT", "CBT Timer", "HOTS + Review", "TryOut Akbar"] as const;

export function TryoutAnimatedCover({
  index = 0,
  tier = "FREE",
}: {
  index?: number;
  tier?: "FREE" | "PREMIUM";
  questionCount?: number;
}) {
  const src = COVER_PHOTOS[index % COVER_PHOTOS.length];
  const chip = CHIPS[index % CHIPS.length];

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-muted">
      <img
        src={src}
        alt={`Simulasi ${chip}`}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 dark:bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-xs backdrop-blur-xs">
        {tier === "FREE" ? "Gratis" : chip}
      </span>
    </div>
  );
}
