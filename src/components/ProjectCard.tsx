import Image from "next/image";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { Project } from "@/types";
import { getProjectLinks } from "@/lib/links";
import { GitHubIcon } from "./icons/BrandIcons";
import { ProjectArt } from "./ProjectArt";

const LINK_ICONS = {
  github: GitHubIcon,
  demo: ArrowUpRight,
  docs: BookOpen,
} as const;

/**
 * Project card. Renders a screenshot when `image` is provided, otherwise one of
 * the animated line-art thumbnails. Missing links are skipped — never faked.
 */
export function ProjectCard({ project }: { project: Project }) {
  const links = getProjectLinks(project);
  const tags = project.technologies.filter(Boolean);
  const showcaseLinks = links.length > 0 || project.placeholder;

  return (
    <article className="card" data-block data-b="box">
      <div className="thumb" data-b="box">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} preview`}
            fill
            sizes="(max-width: 620px) 100vw, (max-width: 980px) 50vw, 33vw"
            className="thumb-img"
          />
        ) : (
          <ProjectArt art={project.art ?? "telemetry"} />
        )}
      </div>

      <div className="body">
        <div className="card-top" data-b="box">
          <span className="kind">{project.category}</span>
          {project.status ? <span className="card-status">{project.status}</span> : null}
        </div>
        <h3 data-b="text">{project.name}</h3>
        <p data-b="text">{project.description}</p>

        {tags.length > 0 ? (
          <div className="tags" data-b="box">
            {tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        ) : null}

        {showcaseLinks ? (
          <div className="card-links" data-b="box">
            {links.map((link) => {
              const Icon = LINK_ICONS[link.key];
              return (
                <a
                  key={link.key}
                  className="card-link"
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon aria-hidden="true" />
                  {link.label}
                </a>
              );
            })}
            {links.length === 0 && project.placeholder ? (
              <span className="ph-chip">Placeholder · links to be added</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
