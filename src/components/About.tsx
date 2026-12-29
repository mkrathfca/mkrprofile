import { profile } from "@/data/profile";
import { sectionCopy } from "@/data/content";
import { Timeline } from "./Timeline";

/** Two-column "How I got here" section: story and vision pillars on the left, milestones on the right. */
export function About() {
  const { bio, vision } = profile;

  return (
    <section className="sec about" id="about" aria-labelledby="about-title">
      <div data-block>
        <h2 className="h" id="about-title" data-b="text">
          {sectionCopy.about.heading}
        </h2>
        {bio.paragraphs.map((paragraph, index) => (
          <p key={index} data-b="text">
            {paragraph}
          </p>
        ))}

        {vision.length > 0 ? (
          <div className="pillars" data-b="box">
            <h3 data-b="text">{sectionCopy.about.visionHeading}</h3>
            <ul>
              {vision.map((pillar) => (
                <li key={pillar.title} data-b="text">
                  <strong>{pillar.title}</strong>
                  <span>{pillar.description}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {bio.quote ? (
          <p className="quote" data-b="text">
            {bio.quote}
          </p>
        ) : null}
      </div>
      <Timeline />
    </section>
  );
}
