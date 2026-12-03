"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";

export function YouTubeWalkthrough({
  videoId,
  title,
  poster,
}: {
  videoId: string;
  title: string;
  poster?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const safeId = videoId.replace(/[^A-Za-z0-9_-]/g, "");
  if (!safeId) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/80 bg-[#08131f] shadow-[0_18px_48px_rgba(12,56,96,0.14)]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white">
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#60c6f4]">
          3D ARCHITECTURAL WALKTHROUGH FILM
        </span>
        <span className="text-[11px] text-white/70">Privacy-enhanced embed</span>
      </div>
      <div className="relative aspect-[16/9] w-full bg-black">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}`}
            className="group relative block h-full w-full cursor-pointer text-left"
          >
            <img
              src={poster || `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`}
              alt={title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-[#060f1a]/45 transition-colors group-hover:bg-[#060f1a]/30" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#60c6f4] text-[#08131f] shadow-[0_14px_34px_rgba(96,198,244,0.45)] transition-transform duration-200 group-hover:scale-105 group-hover:bg-white">
                <Play className="h-6 w-6 translate-x-0.5 fill-current" />
              </span>
              <span className="rounded-full bg-[#08131f]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
                Play 3D Walkthrough
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
