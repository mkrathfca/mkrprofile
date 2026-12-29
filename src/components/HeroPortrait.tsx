import Image from "next/image";
import { profile } from "@/data/profile";

/**
 * Hero portrait disc. Uses profile.photo when provided; otherwise shows the
 * designed monogram disc (initials + role kicker), which is the intended look
 * for the interactive version.
 */
export function HeroPortrait() {
  const { photo, photoAlt, initials, name, portraitTagline, monogramKicker, monogramNote } =
    profile;

  return (
    <figure className="portrait">
      <div className="pwrap">
        <div
          className="disc"
          data-b="box"
          {...(photo ? {} : { role: "img", "aria-label": `${name} monogram` })}
        >
          {photo ? (
            <Image
              src={photo}
              alt={photoAlt || `Portrait of ${name}`}
              fill
              priority
              sizes="(max-width: 980px) 74vw, 34vw"
              className="disc-img"
            />
          ) : (
            <div className="monogram" aria-hidden="true">
              <span className="mono-kicker">{monogramKicker || "Portfolio"}</span>
              <span className="mono-letters">{initials}</span>
              <span className="mono-note">{monogramNote || "Portfolio"}</span>
            </div>
          )}
        </div>
        <figcaption className="tagline" data-b="text">
          {portraitTagline}
        </figcaption>
      </div>
    </figure>
  );
}
