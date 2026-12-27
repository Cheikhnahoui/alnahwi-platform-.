import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Official portrait slot. The picture is only shown when a file named
 * public/images/sheikh-portrait.(webp|png|jpg) exists, i.e. once an official, permitted photograph
 * is supplied. It should be a cut-out with a transparent background, so the person stands inside
 * the arch of the hero. Without it the arch shows a drawn night scene.
 */
const CANDIDATES = ["webp", "png", "jpg"] as const;

export function findPortrait(): string | null {
  for (const ext of CANDIDATES) {
    const file = `sheikh-portrait.${ext}`;
    if (existsSync(path.join(process.cwd(), "public", "images", file))) return `/images/${file}`;
  }
  return null;
}
