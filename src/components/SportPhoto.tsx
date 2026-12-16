import Image from "next/image";
import { SportArt } from "@/components/SportArt";
import { photoCredit, photoUrl, sportPhoto, type StockPhoto } from "@/lib/stock";

/** Fills its (relatively positioned, sized) parent with a free stock photo for the sport.
 *  Falls back to the line-art banner when no photo is set (e.g. shooting). */
export function SportPhoto({
  sport,
  photo,
  sizes = "(min-width: 1024px) 400px, 100vw",
  priority = false,
  credit = true,
  className = "",
}: {
  sport?: string | null;
  photo?: StockPhoto | null;
  sizes?: string;
  priority?: boolean;
  credit?: boolean;
  className?: string;
}) {
  const p = photo ?? sportPhoto(sport);
  if (!p) return <SportArt sport={sport} align="center" />;
  const c = photoCredit(p);
  return (
    <>
      <Image src={photoUrl(p)} alt={p.alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
      {credit && (
        <a
          href={c.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="absolute bottom-1.5 right-2 z-10 rounded bg-white/80 px-1.5 py-0.5 text-[10px] leading-none text-ink/70 hover:text-ink"
        >
          Photo {c.name} / Unsplash
        </a>
      )}
    </>
  );
}
