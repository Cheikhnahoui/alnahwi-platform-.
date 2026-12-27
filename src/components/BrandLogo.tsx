/**
 * The official logo of the platform, as supplied by the owner (public/images/logo.webp). Only its
 * emblem (arch, open book and portrait) is shown, on a white disc: the name is always written beside
 * it as text, so the lettering inside the file is cropped away and the image has an empty alt.
 */
export function BrandLogo({ size = 52 }: { size?: number }) {
  const width = Math.round(size * 1.32);
  return (
    <span
      className="relative block shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-white/40"
      style={{ width: size, height: size }}
    >
      {/* A fixed local file with known proportions, so a plain <img> is enough. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.webp"
        alt=""
        width={400}
        height={376}
        decoding="async"
        className="absolute max-w-none"
        style={{ width, height: "auto", top: size * 0.04, left: (size - width) / 2 - size * 0.01 }}
      />
    </span>
  );
}
