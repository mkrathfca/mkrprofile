"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";
import { scrollToHash } from "@/lib/scroll";

type ScrollLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
};

/**
 * Anchor that smooth-scrolls to in-page targets (yielding the autopilot first)
 * and opens external links safely in a new tab.
 */
export function ScrollLink({ href, onClick, children, target, rel, ...rest }: ScrollLinkProps) {
  const isHash = href.startsWith("#");
  const isExternal = /^https?:\/\//i.test(href);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (isHash && scrollToHash(href)) e.preventDefault();
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : { target, rel })}
      {...rest}
    >
      {children}
    </a>
  );
}
