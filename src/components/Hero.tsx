import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { getHeroSecondary } from "@/lib/links";
import { Navbar } from "./Navbar";
import { MegaWord } from "./MegaWord";
import { HeroPortrait } from "./HeroPortrait";
import { CurrentlyBuilding } from "./CurrentlyBuilding";
import { Stats } from "./Stats";
import { ScrollLink } from "./ui/ScrollLink";

/**
 * First screen. The whole hero is one build block, so the 18 agents wireframe
 * and assemble the navigation, wordmark, intro, portrait, bench list and stats
 * together before the accent colour picker runs.
 */
export function Hero() {
  const secondary = getHeroSecondary();
  const isRoute = secondary.href.startsWith("/");

  return (
    <section className="hero" id="top" data-block aria-labelledby="hero-title">
      <Navbar />
      <div className="hero-nav-space" aria-hidden="true" />

      <MegaWord text={profile.wordmark} />

      <div className="intro">
        <span className="hello" data-b="text">
          {profile.hello}
        </span>
        <h1 className="name" id="hero-title" data-b="box">
          {profile.displayName}
        </h1>
        <p className="role" data-b="text">
          <i aria-hidden="true" />
          {profile.role}
        </p>
        <p className="lede" data-b="text">
          {profile.intro.before}
          <b>{profile.intro.highlight}</b>
          {profile.intro.after}
        </p>
        <div className="cta">
          <ScrollLink className="btn pri" href="#work" data-b="box">
            See my work
            <ArrowDown aria-hidden="true" />
          </ScrollLink>
          {isRoute ? (
            <Link className="btn" href={secondary.href} data-b="box">
              {secondary.label}
              <ArrowRight aria-hidden="true" />
            </Link>
          ) : (
            <ScrollLink className="btn" href={secondary.href} data-b="box">
              {secondary.label}
              {secondary.external ? <ArrowUpRight aria-hidden="true" /> : null}
            </ScrollLink>
          )}
        </div>
      </div>

      <HeroPortrait />
      <CurrentlyBuilding />
      <Stats />
    </section>
  );
}
