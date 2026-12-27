/**
 * The site's own ornaments, drawn as SVG in black, white and grey: a pointed horseshoe arch with a
 * band of eight-point stars, night scenes that go inside it, a round emblem and the wavy edge
 * between dark and light areas. Everything here is decorative unless a label is given.
 */
export type Motif = "mosque" | "book" | "steps" | "mic" | "lamp" | "scroll" | "quill" | "waves";

const OUTER =
  "M22 392V262C2 234 -2 196 8 164C26 104 98 66 150 8C202 66 274 104 292 164C302 196 298 234 278 262V392Z";
const INNER =
  "M54 392V252C36 228 32 198 40 172C55 124 108 92 150 48C192 92 245 124 260 172C268 198 264 228 246 252V392Z";

/** Dunes under a night sky, with one white shape that stands for the subject. */
function Scene({ motif }: { motif: Motif }) {
  return (
    <>
      <rect x="0" y="0" width="300" height="400" fill="#0a0a0a" />
      <g fill="#fff">
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={r > 1.2 ? 0.95 : 0.6} />
        ))}
      </g>
      <path d="M0 268C60 236 116 246 168 262S262 268 300 240V400H0Z" fill="#3d3d3d" />
      <g transform="translate(150 214)">{MOTIFS[motif]}</g>
      <path d="M0 310C52 284 104 290 156 306S256 322 300 292V400H0Z" fill="#8f8f8f" />
      <path d="M0 350C70 322 128 342 184 350S264 350 300 334V400H0Z" fill="#dcdcdc" />
    </>
  );
}

const STARS: [number, number, number][] = [
  [150, 78, 1.6],
  [118, 112, 1],
  [186, 118, 1.2],
  [84, 142, 1.4],
  [220, 150, 1],
  [134, 138, 0.9],
  [170, 158, 0.9],
  [62, 184, 1],
  [240, 190, 1.5],
  [98, 196, 0.9],
  [206, 208, 0.9],
];

const line = {
  fill: "none",
  stroke: "#fff",
  strokeWidth: 5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/* Each shape is centred on 0,0 and stands on y = 84, behind the nearer dunes. */
const MOTIFS: Record<Motif, React.ReactNode> = {
  mosque: (
    <g fill="#fff">
      <path d="M-46 96V34C-46 6 -20 -2 -4 -24C12 -2 38 6 38 34V96Z" />
      <path d="M-5 -42h2v20h-2z" />
      <path d="M52 96V-34h18V96Z" />
      <path d="M49 -34C49 -48 61 -52 61 -66C61 -52 73 -48 73 -34Z" />
      <path d="M48 -8h26v6H48z" />
      <path d="M-18 96V62C-18 50 -8 46 -4 38C0 46 10 50 10 62V96Z" fill="#0a0a0a" />
    </g>
  ),
  book: (
    <g>
      <path d="M0 -22C-22 -40 -50 -40 -72 -32V42C-50 34 -22 36 0 52Z" fill="#fff" />
      <path d="M0 -22C22 -40 50 -40 72 -32V42C50 34 22 36 0 52Z" fill="#e2e2e2" />
      <path
        d="M-58 -12C-42 -17 -26 -16 -14 -10M-58 6C-42 1 -26 2 -14 8M-58 24C-42 19 -26 20 -14 26M58 -12C42 -17 26 -16 14 -10M58 6C42 1 26 2 14 8M58 24C42 19 26 20 14 26"
        {...line}
        stroke="#0a0a0a"
        strokeWidth={3}
      />
      <path d="M-50 92L38 46M50 92L-38 46" {...line} strokeWidth={8} />
    </g>
  ),
  steps: (
    <g fill="#fff">
      <path d="M-74 96V66H-44V40H-14V14H16V-12H46V96Z" />
      <path d="M31 -62L37 -47L52 -47L40 -37L45 -22L31 -31L17 -22L22 -37L10 -47L25 -47Z" />
    </g>
  ),
  mic: (
    <g>
      <rect x="-22" y="-60" width="44" height="84" rx="22" fill="#fff" />
      <path d="M-40 -8C-40 52 40 52 40 -8M0 38V78M-28 78H28" {...line} strokeWidth={7} />
      <path d="M-10 -36H10M-10 -20H10M-10 -4H10" {...line} stroke="#0a0a0a" strokeWidth={3} />
    </g>
  ),
  lamp: (
    <g>
      <path d="M0 -92V-56" {...line} strokeWidth={3} />
      <path d="M-20 -44C-20 -56 20 -56 20 -44L34 -26H-34Z" fill="#fff" />
      <path d="M-30 -20H30L24 44H-24Z" fill="#fff" />
      <path d="M0 -8C14 8 12 30 0 34C-12 30 -14 8 0 -8Z" fill="#0a0a0a" />
      <path d="M-32 50H32V60H-32Z" fill="#fff" />
    </g>
  ),
  scroll: (
    <g>
      <path d="M-46 -52H46V74H-46Z" fill="#fff" />
      <path d="M-58 -62H58V-44H-58ZM-58 66H58V84H-58Z" fill="#cfcfcf" />
      <path
        d="M-28 -22H28M-28 0H28M-28 22H28M-28 44H4"
        {...line}
        stroke="#0a0a0a"
        strokeWidth={4}
      />
    </g>
  ),
  quill: (
    <g>
      <path d="M62 -74C2 -66 -36 -22 -38 44C26 40 64 -4 62 -74Z" fill="#fff" />
      <path d="M44 -54L-62 88" {...line} stroke="#0a0a0a" strokeWidth={3} />
      <path d="M-38 44L-62 88" {...line} strokeWidth={6} />
    </g>
  ),
  waves: (
    <g {...line} strokeWidth={9}>
      <path d="M-64 -8V24M-38 -34V50M-12 -62V78M14 -40V56M40 -22V38M66 -6V22" />
    </g>
  ),
};

/** The arch. With `photo` it frames a cut-out picture, otherwise a night scene. */
export function Arch({
  motif = "mosque",
  photo,
  label,
  onDark = false,
  className = "",
}: {
  motif?: Motif;
  photo?: string;
  label?: string;
  /** On a dark background the band is white, on a light one it is black. */
  onDark?: boolean;
  className?: string;
}) {
  const id = onDark ? "arch-light" : "arch-dark";
  const band = onDark ? "#f2f2f2" : "#0a0a0a";
  const cut = onDark ? "#0a0a0a" : "#ffffff";
  return (
    <svg
      viewBox="-6 0 312 400"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <defs>
        <pattern id={`${id}-stars`} width="26" height="26" patternUnits="userSpaceOnUse">
          <g fill="none" stroke={cut} strokeWidth="1.5">
            <rect x="6" y="6" width="14" height="14" />
            <rect x="6" y="6" width="14" height="14" transform="rotate(45 13 13)" />
            <path d="M0 13H3M23 13H26M13 0V3M13 23V26" />
          </g>
          <circle cx="13" cy="13" r="2" fill={cut} />
        </pattern>
        <clipPath id={`${id}-inside`}>
          <path d={INNER} />
        </clipPath>
        <radialGradient id={`${id}-glow`} cx="50%" cy="42%" r="60%">
          <stop offset="0" stopColor="#8a8a8a" />
          <stop offset="1" stopColor="#1c1c1c" />
        </radialGradient>
      </defs>
      <path d={OUTER} fill={band} />
      <path d={OUTER} fill={`url(#${id}-stars)`} />
      <path d={OUTER} fill="none" stroke={band} strokeWidth="5" />
      <g clipPath={`url(#${id}-inside)`}>
        {photo ? (
          <>
            <rect width="300" height="400" fill={`url(#${id}-glow)`} />
            <image
              href={photo}
              x="12"
              y="84"
              width="260"
              height="316"
              preserveAspectRatio="xMidYMax meet"
            />
          </>
        ) : (
          <Scene motif={motif} />
        )}
      </g>
      <path d={INNER} fill="none" stroke={band} strokeWidth="6" />
      <path d={INNER} fill="none" stroke={cut} strokeWidth="1.5" />
      <path d="M12 390H288V400H12Z" fill={band} />
    </svg>
  );
}

/** Round emblem of a series: the same night scene inside a beaded ring. */
export function Medallion({ motif, className = "" }: { motif: Motif; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <defs>
        <clipPath id="medallion-inside">
          <circle cx="100" cy="100" r="86" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="99" fill="#0a0a0a" />
      <g clipPath="url(#medallion-inside)">
        <g transform="translate(-20 -80) scale(.8)">
          <Scene motif={motif} />
        </g>
      </g>
      <circle cx="100" cy="100" r="86" fill="none" stroke="#fff" strokeWidth="1.5" />
      <circle
        cx="100"
        cy="100"
        r="92.5"
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="0 9.68"
      />
    </svg>
  );
}

/** Wavy edge: put it at the bottom of a dark area (`text-paper`) or on top of one (`text-footer`). */
export function Wave({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 h-8 w-full sm:h-12 ${className}`}
    >
      <path
        fill="currentColor"
        d="M0 34C130 6 300 0 480 10C640 20 700 42 860 38C1040 34 1130 2 1270 10C1350 14 1400 24 1440 30V61H0Z"
      />
    </svg>
  );
}
