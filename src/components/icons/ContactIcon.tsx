import { Globe, Mail } from "lucide-react";
import type { IconKey } from "@/types";
import { GitHubIcon, InstagramIcon, LinkedInIcon, XIcon, YouTubeIcon } from "./BrandIcons";

interface ContactIconProps {
  icon: IconKey;
  className?: string;
}

/** Renders the right glyph for an email, website or social contact link. */
export function ContactIcon({ icon, className }: ContactIconProps) {
  const props = { className, "aria-hidden": true, focusable: false } as const;
  switch (icon) {
    case "mail":
      return <Mail {...props} />;
    case "globe":
      return <Globe {...props} />;
    case "github":
      return <GitHubIcon {...props} />;
    case "linkedin":
      return <LinkedInIcon {...props} />;
    case "instagram":
      return <InstagramIcon {...props} />;
    case "youtube":
      return <YouTubeIcon {...props} />;
    case "x":
      return <XIcon {...props} />;
  }
}
