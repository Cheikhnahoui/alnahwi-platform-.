"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, Pause, Play, SkipBack, SkipForward } from "lucide-react";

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

  return (
    <section aria-label="قائمة الدروس" className="relative">
      <div className="sticky top-2 z-10 mb-6 rounded-2xl border border-line bg-[#fffdf8]/95 p-4 shadow-[0_6px_24px_rgba(16,67,60,0.08)] backdrop-blur sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] font-bold text-ink" aria-live="polite">
            {now ? (
              <>
                <span className="text-gold">يُستمع الآن: </span>الدرس {now.number}
              </>
            ) : (
              "اختر درسًا للاستماع"
            )}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => prev !== null && start(prev)}
              disabled={prev === null}
              aria-label="الدرس السابق"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand disabled:opacity-35"
            >
              {/* RTL: "previous" points right */}
              <SkipForward aria-hidden size={15} />
            </button>
            <button
              type="button"
              onClick={() => (current === null ? first !== null && start(first) : start(current))}
              disabled={first === null}
              aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {playing ? <Pause aria-hidden size={18} /> : <Play aria-hidden size={18} />}
            </button>
            <button
              type="button"
              onClick={() => next !== null && start(next)}
              disabled={next === null}
              aria-label="الدرس التالي"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-brand disabled:opacity-35"
            >
              <SkipBack aria-hidden size={15} />
            </button>
          </div>
        </div>
        <audio
          ref={audio}
          controls
          preload="none"
          className={`mt-3 w-full ${now ? "" : "hidden"}`}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            if (continuous && next !== null) start(next);
          }}
        >
          متصفحك لا يدعم تشغيل الصوت.
        </audio>
        <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-[13px] text-[#4b5a56]">
          <input
            type="checkbox"
            checked={continuous}
            onChange={(e) => setContinuous(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand)]"
          />
          تشغيل متتابع (ينتقل إلى الدرس التالي تلقائيًا)
        </label>
      </div>

      <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-[#fffdf8]">
        {lessons.map((l, i) => {
          const active = i === current;
          return (
            <li
              key={l.id}
              className={`flex items-center gap-4 px-4 py-3 sm:px-5 ${active ? "bg-[#f3efe4]" : ""}`}
            >
              <button
                type="button"
                onClick={() => start(i)}
                disabled={!l.src}
                aria-label={
                  active && playing ? `إيقاف الدرس ${l.number}` : `تشغيل الدرس ${l.number}`
                }
                aria-pressed={active && playing}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-30 ${
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-line text-ink hover:border-brand"
                }`}
              >
                {active && playing ? (
                  <Pause aria-hidden size={15} />
                ) : (
                  <Play aria-hidden size={15} />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[15.5px] font-bold text-ink">الدرس {l.number}</p>
                {l.date && <p className="text-[13px] text-[#5f6b66]">{l.date}</p>}
              </div>
              <Link
                href={`/library/${encodeURIComponent(l.slug)}`}
                className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium text-brand hover:bg-[#efeadf]"
              >
                صفحة الدرس
                <ArrowLeft aria-hidden size={13} />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
