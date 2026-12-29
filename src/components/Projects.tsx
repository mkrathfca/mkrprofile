import { projects } from "@/data/projects";
import { sectionCopy } from "@/data/content";
import { ProjectCard } from "./ProjectCard";

/** Project showcase grid. */
export function Projects() {
  const allPlaceholders = projects.length > 0 && projects.every((project) => project.placeholder);

  return (
    <section className="sec" id="work" aria-labelledby="work-title">
      <div data-block>
        <h2 className="h" id="work-title" data-b="text">
          {sectionCopy.work.heading}
        </h2>
        <p className="sub" data-b="text">
          {allPlaceholders ? sectionCopy.work.subPlaceholder : sectionCopy.work.subReal}
        </p>
      </div>
      <div className="cards">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
