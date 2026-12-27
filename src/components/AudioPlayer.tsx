"use client";

import { useRef, useSyncExternalStore } from "react";
import { LoaderCircle, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { formatDuration } from "@/lib/format";

const EVENTS = [
  "timeupdate",
  "durationchange",
  "loadedmetadata",
  "emptied",
  "play",
  "playing",
  "pause",
  "ended",
  "waiting",
  "seeked",
  "ratechange",
  "error",
] as const;
const RATES = [1, 1.25, 1.5, 2];
const SKIP = 15;
const IDLE = "0|0|1|1|0|0";

/** The element itself is the only source of truth; this is a comparable summary of it. */
function read(el: HTMLAudioElement | null): string {
  if (!el) return IDLE;
  const duration = Number.isFinite(el.duration) ? Math.floor(el.duration) : 0;
  const busy = !el.paused && el.readyState < 3;
  return [
    Math.floor(el.currentTime),
    duration,
    Number(el.paused),
    el.playbackRate,
    Number(busy),
    Number(Boolean(el.error)),
  ].join("|");
}

/**
 * The site's audio player. Pass `src` for a single recording, or leave it out and drive the
 * element through `audioRef` (the series playlist does this, inside the visitor's click).
 */
export function AudioPlayer({
  src,
  label,
  heading,
  audioRef,
  onPlayingChange,
  onEnded,
  onStart,
  before,
  after,
  children,
}: {
  src?: string;
  label: string;
  heading?: React.ReactNode;
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  onPlayingChange?: (playing: boolean) => void;
  onEnded?: () => void;
  /** Called instead of play() when nothing is loaded yet. */
  onStart?: () => void;
  before?: React.ReactNode;
  after?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const own = useRef<HTMLAudioElement>(null);
  const ref = audioRef ?? own;

  const snapshot = useSyncExternalStore(
    (notify) => {
      const el = ref.current;
      if (!el) return () => undefined;
      EVENTS.forEach((e) => el.addEventListener(e, notify));
      return () => EVENTS.forEach((e) => el.removeEventListener(e, notify));
    },
    () => read(ref.current),
    () => IDLE,
  );
  const [time, duration, paused, rate, busy, failed] = snapshot.split("|").map(Number);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (!el.currentSrc && !el.src && onStart) return onStart();
    if (el.paused) void el.play().catch(() => undefined);
    else el.pause();
  };
  const seek = (to: number) => {
    const el = ref.current;
    if (el && duration) el.currentTime = Math.min(Math.max(to, 0), duration);
  };
  const nextRate = () => {
    const el = ref.current;
    if (!el) return;
    const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    // Loading another file resets the rate to the default one, so both are set.
    el.defaultPlaybackRate = r;
    el.playbackRate = r;
  };

  const clock = (s: number) => formatDuration(s) ?? "0:00";
  const side =
    "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <div
      role="group"
      aria-label={label}
      className="on-dark night rounded-3xl p-4 shadow-card text-white sm:p-6"
    >
      <audio
        ref={ref}
        src={src}
        preload={src ? "metadata" : "none"}
        onPlay={() => onPlayingChange?.(true)}
        onPause={() => onPlayingChange?.(false)}
        onEnded={() => {
          onPlayingChange?.(false);
          onEnded?.();
        }}
      />
      {heading && <div className="mb-3 text-[15px] font-semibold">{heading}</div>}

      <input
        type="range"
        min={0}
        max={duration || 1}
        step={1}
        value={Math.min(time, duration || 1)}
        disabled={!duration}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="موضع الاستماع"
        aria-valuetext={`${clock(time)} من ${clock(duration)}`}
        className="audio-seek"
        style={{ "--played": `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
      />
      <div className="mt-1 flex items-center justify-between text-[13px] max-sm:h-9 tabular-nums text-white/75">
        <span className="ltr-isolate">{clock(time)}</span>
        <span className="ltr-isolate">{duration ? clock(duration) : "--:--"}</span>
      </div>

      <div className="relative mt-1 grid grid-cols-1 justify-items-center sm:grid-cols-[1fr_auto_1fr] sm:justify-items-stretch items-center gap-2">
        <button
          type="button"
          onClick={nextRate}
          aria-label={`سرعة التشغيل ${rate}`}
          className="h-11 min-w-12 justify-self-start max-sm:absolute max-sm:-top-10 max-sm:left-1/2 max-sm:h-9 max-sm:min-w-16 max-sm:-translate-x-1/2 max-sm:bg-white/10 rounded-full px-2 text-[14px] font-semibold tabular-nums text-white/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span className="ltr-isolate">{rate}×</span>
        </button>
        <div className="flex items-center gap-1 sm:gap-2">
          {before}
          <button
            type="button"
            onClick={() => seek(time - SKIP)}
            disabled={!duration}
            aria-label={`رجوع ${SKIP} ثانية`}
            className={side}
          >
            <RotateCcw aria-hidden size={30} strokeWidth={1.5} />
            <span aria-hidden className="absolute text-[11px] font-semibold tabular-nums">
              {SKIP}
            </span>
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={paused ? "تشغيل" : "إيقاف مؤقت"}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-brand transition-transform active:scale-95"
          >
            {busy ? (
              <LoaderCircle aria-hidden size={24} className="animate-spin" />
            ) : paused ? (
              <Play aria-hidden size={24} fill="currentColor" />
            ) : (
              <Pause aria-hidden size={24} fill="currentColor" />
            )}
          </button>
          <button
            type="button"
            onClick={() => seek(time + SKIP)}
            disabled={!duration}
            aria-label={`تقديم ${SKIP} ثانية`}
            className={side}
          >
            <RotateCw aria-hidden size={30} strokeWidth={1.5} />
            <span aria-hidden className="absolute text-[11px] font-semibold tabular-nums">
              {SKIP}
            </span>
          </button>
          {after}
        </div>
        <span className="max-sm:hidden" />
      </div>

      {failed ? (
        <p role="alert" className="mt-3 text-[14px]">
          تعذّر تشغيل التسجيل. تحقّق من الاتصال ثم أعد تحميل الصفحة.
        </p>
      ) : null}
      {children}
      {src && (
        <noscript>
          <audio controls preload="none" src={src} className="mt-3 w-full" />
        </noscript>
      )}
    </div>
  );
}
