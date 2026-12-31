"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";

type ScholarProfileLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "href" | "target" | "rel" | "onClick"
> & {
  href: string;
};

/**
 * Google Scholar research-profile link shared by both portfolio versions.
 *
 * Keeps a real anchor (new tab + noopener/noreferrer, works without JS) and
 * falls back to same-tab navigation when a browser or embedded preview blocks
 * the new tab, so the Scholar profile always opens.
 */
export function ScholarProfileLink({ href, children, ...rest }: ScholarProfileLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    const opened = window.open(href, "_blank");
    if (opened) {
      try {
        opened.opener = null;
      } catch {
        // The new tab still opened even if opener cannot be cleared.
      }
      return;
    }
    window.location.assign(href);
  };

  return (
    <a
      {...rest}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-scholar-link
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
