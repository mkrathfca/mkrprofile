import { technologies, techStackIsSample } from "@/data/technologies";
import { sectionCopy } from "@/data/content";
import { cn } from "@/lib/utils";

/** Typographic stack list grouped by category — no progress bars, just chips. */
export function TechStack() {
  return (
    <section className="sec" id="stack" aria-labelledby="stack-title">
      <div data-block>
        <h2 className="h" id="stack-title" data-b="text">
          {sectionCopy.stack.heading}
        </h2>
        <p className="sub" data-b="text">
          {techStackIsSample ? sectionCopy.stack.subSample : sectionCopy.stack.subReal}
        </p>
      </div>

      <div className="stack" data-block>
        {technologies.map((group) => (
          <div className="row" data-b="box" key={group.category}>
            <h3 data-b="text">{group.category}</h3>
            <div className="chips">
              {group.items.map((item, index) => {
                const hot = group.highlight ? item === group.highlight : index === 0;
                return (
                  <span className={cn(hot && "hot")} data-b="box" key={item}>
                    {item}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
