import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { sectionCopy } from "@/data/content";
import { YOUTUBE_CHANNELS, mediaItemLabel } from "@/data/media";

/**
 * YouTube contributions section for the V2 interactive build. Four channel
 * cards with self-hosted avatars and short video / Short thumbnails. Every
 * card and thumbnail is a `data-block` / `data-b` layer so the build agent
 * constructs it with the rest of the page.
 */
export function Media() {
  return (
    <section className="sec media" id="media" aria-labelledby="media-title">
      <div data-block>
        <h2 className="h" id="media-title" data-b="text">
          {sectionCopy.media.heading}
        </h2>
        <p className="sub" data-b="text">
          {sectionCopy.media.subReal}
        </p>
      </div>

      <div className="media-grid">
        {YOUTUBE_CHANNELS.map((channel) => (
          <article
            className="media-card"
            key={channel.id}
            data-block
            data-b="box"
            data-media-channel={channel.id}
          >
            <header className="media-head" data-b="box">
              <Image
                src={channel.avatar}
                alt=""
                width={56}
                height={56}
                className="media-avatar"
              />
              <div className="media-id" data-b="text">
                <h3>
                  <a
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-media-channel-link={channel.id}
                  >
                    {channel.name}
                  </a>
                </h3>
                <span className="media-handle">{channel.handle}</span>
              </div>
            </header>

            <p className="media-tag" data-b="text">
              {channel.tagline}
            </p>
            <p className="media-desc" data-b="text">
              {channel.description}
            </p>

            <div className="media-thumbs" data-b="box">
              {channel.items.map((item) => (
                <a
                  key={item.id}
                  className="media-thumb"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={mediaItemLabel(item)}
                  title={item.title}
                  data-media-item={item.id}
                >
                  <span className="media-thumb-frame">
                    <Image
                      src={item.thumb}
                      alt=""
                      width={640}
                      height={360}
                      sizes="(max-width: 520px) 50vw, (max-width: 980px) 33vw, 16vw"
                      className="media-thumb-img"
                    />
                    <span className="media-badge">
                      {item.kind === "short" ? "Short" : item.duration ?? "Video"}
                    </span>
                  </span>
                  <span className="media-thumb-title">{item.title}</span>
                </a>
              ))}
            </div>

            <div className="media-links" data-b="box">
              <a href={channel.url} target="_blank" rel="noopener noreferrer">
                Visit channel <ArrowUpRight aria-hidden="true" />
              </a>
              {channel.extraLink ? (
                <a
                  href={channel.extraLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-media-extra={channel.id}
                >
                  {channel.extraLink.label} <ArrowUpRight aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
