import { profile } from "@/data/profile";
import type { ContactLink, IconKey, Project, ProjectLink, SocialKey } from "@/types";
import { safeEmail, safeHref } from "@/lib/utils";

export const SOCIAL_ORDER: SocialKey[] = ["github", "linkedin", "instagram", "youtube", "x"];

export const SOCIAL_LABELS: Record<IconKey, string> = {
  mail: "Email",
  globe: "Website",
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  x: "X",
};

/** Social profiles that have a real, valid URL configured. */
export function getSocialLinks(): ContactLink[] {
  const links: ContactLink[] = [];
  for (const key of SOCIAL_ORDER) {
    const href = safeHref(profile.social[key]);
    if (href) {
      links.push({ key, label: SOCIAL_LABELS[key], href, external: true });
    }
  }
  return links;
}

/** The public website link, when configured with an http(s) URL. */
export function getWebsiteLink(): ContactLink | null {
  const href = safeHref(profile.website);
  if (!href || !/^https?:\/\//i.test(href)) return null;
  let label = profile.websiteLabel?.trim();
  if (!label) {
    try {
      label = new URL(href).host.replace(/^www\./, "");
    } catch {
      label = "Website";
    }
  }
  return { key: "globe", label, href, external: true };
}

/** Email (when configured), website, then configured social profiles. */
export function getContactLinks(): ContactLink[] {
  const links: ContactLink[] = [];
  const email = safeEmail(profile.email);
  if (email) {
    links.push({ key: "mail", label: "Email me", href: `mailto:${email}`, external: false });
  }
  const website = getWebsiteLink();
  if (website) links.push(website);
  return [...links, ...getSocialLinks()];
}

/** True when no direct contact channel (email or social profile) is published yet. */
export function hasDirectContact(): boolean {
  return Boolean(safeEmail(profile.email)) || getSocialLinks().length > 0;
}

export function getHeroSecondary(): { label: string; href: string; external: boolean } {
  if (profile.heroSecondary) {
    const href = safeHref(profile.heroSecondary.href);
    if (href) {
      return {
        label: profile.heroSecondary.label,
        href,
        external: /^https?:\/\//i.test(href),
      };
    }
  }
  const firstSocial = getSocialLinks()[0];
  if (firstSocial) {
    return { label: `Follow on ${firstSocial.label}`, href: firstSocial.href, external: true };
  }
  return { label: "Get in touch", href: "#contact", external: false };
}

export function getProjectLinks(project: Project): ProjectLink[] {
  const links: ProjectLink[] = [];
  const github = safeHref(project.github ?? "");
  const demo = safeHref(project.demo ?? "");
  const docs = safeHref(project.docs ?? "");
  if (github) links.push({ key: "github", label: "GitHub", href: github });
  if (demo) links.push({ key: "demo", label: "Live demo", href: demo });
  if (docs) links.push({ key: "docs", label: "Docs", href: docs });
  return links;
}
