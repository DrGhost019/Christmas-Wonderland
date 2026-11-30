"use client";

import { useEffect, useState } from "react";
import en from "@/locales/en.json";
import type { WorldSummaryResponse } from "@/types/world";

export default function HomePage() {
  const [world, setWorld] = useState<WorldSummaryResponse | null>(null);
  const [statusNote, setStatusNote] = useState<string>("Checking Worker API...");

  useEffect(() => {
    let active = true;

    fetch("/api/world")
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as WorldSummaryResponse;
      })
      .then((data) => {
        if (!active) return;
        setWorld(data);
        setStatusNote("Connected to Cloudflare Worker");
      })
      .catch(() => {
        if (!active) return;
        setStatusNote("Static frontend ready (run `npm run dev:worker` for API & D1)");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#071124] via-[#0c1d3d] to-[#13294b] px-6 py-12 text-center">
      <div className="max-w-xl rounded-3xl border border-white/15 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
        <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-amber-300 uppercase">
          Christmas 2026
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {en.enter.headline}
        </h1>
        <p className="mt-4 text-base text-slate-200">{en.enter.subtitle}</p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-black/25 p-4 text-start text-sm text-slate-300">
          <p className="font-medium text-amber-200">Foundation Status</p>
          <p className="mt-1">{statusNote}</p>
          {world ? (
            <ul className="mt-3 space-y-1 text-xs text-slate-300">
              <li>Event State: {world.eventState}</li>
              <li>Server UTC: {world.serverTimeUtc}</li>
              <li>D1 Connected: {world.dbConnected ? "Yes" : "Pending migration/binding"}</li>
            </ul>
          ) : null}
        </div>
      </div>
    </main>
  );
}
