"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";

/** Round button that appears once the reader is well down a page. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(window.scrollY > 900);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  if (!shown) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label="العودة إلى أعلى الصفحة"
      className="fixed bottom-5 end-4 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-ink text-white shadow-card sm:end-6"
    >
      <ChevronUp aria-hidden size={22} />
    </button>
  );
}
