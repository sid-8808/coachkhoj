import { SITE } from "@/lib/site";

/** Standard notice: CoachKhoj does not own the photos; owners can ask for removal by email. */
export function ImageRightsNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-muted ${className}`}>
      CoachKhoj does not own the rights to the photos on this website. Each photo is credited to its source where known. If you own a photo and want it
      removed, email{" "}
      <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Photo removal request")}`} className="font-semibold text-ink underline">
        {SITE.email}
      </a>{" "}
      with the page link and we will take it down.
    </p>
  );
}
