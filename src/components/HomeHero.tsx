import { Suspense } from "react";
import { Search } from "lucide-react";
import { Arch, Wave } from "./Artwork";
import { findPortrait } from "./HeroPortrait";

/** Night banner of the home page. `stats` streams in, so the banner itself never waits for data. */
export function HomeHero({ stats }: { stats?: React.ReactNode }) {
  const portrait = findPortrait();
  return (
    <section className="on-dark relative isolate overflow-hidden text-white">
      <div aria-hidden className="night absolute inset-x-0 bottom-1 top-0 -z-10" />
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-x-12 gap-y-9 px-4 pb-20 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:pb-28 lg:pt-14">
        <Arch
          onDark
          photo={portrait ?? undefined}
          label={portrait ? "صورة الشيخ عبد الرحمن النحوي" : undefined}
          className="mx-auto w-[62%] max-w-[270px] lg:order-2 lg:w-full lg:max-w-[400px]"
        />
        <div className="text-center lg:text-start">
          <p className="font-calligraphy text-[1.5rem] leading-[1.7] text-white/85 sm:text-[1.875rem]">
            العلمُ يُحفظ بِالتوثيق، ويُنتفعُ به بالنشر
          </p>
          <h1 className="mt-3 font-bold leading-[1.3]">
            <span className="block text-[1.5rem] text-white/85 sm:text-[2rem]">د. الشيخ</span>
            <span className="block text-[clamp(2rem,11vw,2.5rem)] sm:text-[3.5rem] xl:text-[4.25rem]">
              عبد الرحمن النحوي
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-[36rem] text-[1.0625rem] leading-[1.95] text-white/80 sm:text-[1.1875rem] lg:mx-0">
            منصة تجمع المواد العلمية المتاحة للشيخ عبد الرحمن النحوي، وتنظمها لتيسير الوصول إليها مع
            العناية بالمصادر وحقوق النشر.
          </p>
          <form
            action="/library"
            method="get"
            role="search"
            className="mx-auto mt-7 flex h-16 max-w-[40rem] items-center rounded-full border border-white/30 bg-white/10 p-1.5 ps-6 focus-within:border-white lg:mx-0"
          >
            <label htmlFor="hero-search" className="sr-only">
              ابحث في جميع المواد العلمية
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              maxLength={100}
              placeholder="ابحث في جميع المواد العلمية..."
              className="h-full min-w-0 flex-1 bg-transparent text-[17px] text-white outline-none placeholder:text-white/65"
            />
            <button
              type="submit"
              aria-label="بحث"
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-white text-ink transition-opacity hover:opacity-85"
            >
              <Search aria-hidden size={22} />
            </button>
          </form>
          <div className="mt-6 min-h-[34px]">
            <Suspense fallback={null}>{stats}</Suspense>
          </div>
        </div>
      </div>
      <Wave className="-bottom-0.5 text-paper" />
    </section>
  );
}
