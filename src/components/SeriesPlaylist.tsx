"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { AudioPlayer } from "./AudioPlayer";

export type PlaylistLesson = {
  id: string;
  slug: string;
  number: number;
  date: string | null;
  src: string | null;
};

/**
 * All lessons of a series in order, with ONE shared player: pick a lesson and listen, and with
 * "تشغيل متتابع" on, the next lesson starts by itself when one ends. Lessons without playable audio
 * are listed but cannot be played here (their page still opens).
 */
export function SeriesPlaylist({ lessons }: { lessons: PlaylistLesson[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [continuous, setContinuous] = useState(true);

  const playable = (i: number) => i >= 0 && i < lessons.length && Boolean(lessons[i].src);
  const step = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < lessons.length; i += dir) if (playable(i)) return i;
    return null;
  };

  function start(i: number) {
    const el = audio.current;
    if (!el || !playable(i)) return;
    if (i === current) {
      if (el.paused) void el.play().catch(() => undefined);
      else el.pause();
      return;
    }
    setCurrent(i);
    el.src = lessons[i].src!;
    void el.play().catch(() => undefined);
  }

  const first = step(-1, 1);
  const now = current === null ? null : lessons[current];
  const prev = current === null ? null : step(current, -1);
  const next = current === null ? null : step(current, 1);

  const skip =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <section aria-label="قائمة الدروس" className="relative">
      <div className="sticky top-2 z-10 lg:top-[84px] mb-6">
        <AudioPlayer
          audioRef={audio}
          label="مشغّل السلسلة"
          heading={<p aria-live="polite">{now ? `الدرس ${now.number}` : "اختر درسًا للاستماع"}</p>}
          onStart={() => first !== null && start(first)}
          onPlayingChange={setPlaying}
          onEnded={() => {
            if (continuous && next !== null) start(next);
          }}
          before={
            <button
              type="button"
              onClick={() => prev !== null && start(prev)}
              disabled={prev === null}
              aria-label="الدرس السابق"
              className={skip}
            >
              {/* RTL: "previous" points right */}
              <SkipForward aria-hidden size={20} />
            </button>
          }
          after={
            <button
              type="button"
              onClick={() => next !== null && start(next)}
              disabled={next === null}
              aria-label="الدرس التالي"
              className={skip}
            >
              <SkipBack aria-hidden size={20} />
            </button>
          }
        >
          <label className="mt-1 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-[15px] text-white/85">
            <input
              type="checkbox"
              checked={continuous}
              onChange={(e) => setContinuous(e.target.checked)}
              className="h-5 w-5 accent-white"
            />
            الانتقال إلى الدرس التالي تلقائيًا
          </label>
        </AudioPlayer>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {lessons.map((l, i) => {
          const active = i === current;
          return (
            <li
              key={l.id}
              className="flex items-center gap-4 rounded-2xl border border-line bg-white px-4 py-2 transition-colors hover:border-ink"
            >
              <button
                type="button"
                onClick={() => start(i)}
                disabled={!l.src}
                aria-label={
                  active && playing ? `إيقاف الدرس ${l.number}` : `تشغيل الدرس ${l.number}`
                }
                aria-pressed={active && playing}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-30 ${
                  active
                    ? "bg-brand text-white"
                    : "bg-surface text-ink hover:bg-ink hover:text-white"
                }`}
              >
                {active && playing ? (
                  <Pause aria-hidden size={16} fill="currentColor" />
                ) : (
                  <Play aria-hidden size={16} fill="currentColor" />
                )}
              </button>
              <Link
                href={`/library/${encodeURIComponent(l.slug)}`}
                className="group flex min-w-0 flex-1 items-baseline justify-between gap-3 py-2"
              >
                <span className="text-[1.0625rem] font-bold text-ink underline-offset-4 group-hover:underline">
                  الدرس {l.number}
                </span>
                {l.date && <span className="text-[14px] text-soft">{l.date}</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
