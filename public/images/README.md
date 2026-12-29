# Images

Optional real images. Everything works without any images (the Version 01 hero
portrait falls back to the designed `MKR` monogram disc and project cards fall
back to animated line-art thumbnails), so nothing is faked.

Suggested files:

| File | Where it is used | How to enable it |
| --- | --- | --- |
| `portrait.jpg` | Version 01 hero portrait disc | Set `photo: "/images/portrait.jpg"` in `src/data/profile.ts` |
| `project-*.jpg` | Version 01 project card thumbnails | Set an `image` on a project in `src/data/projects.ts` |

Version 02 (`/advisor`) is intentionally image-free: it is a typographic
editorial brief, so it does not consume these files.

Tips:

- Portrait: square crop, at least 800×800, face centred (it is masked to a circle).
- Project thumbnails: 16:9 crop, around 1280×720.
- The site uses `next/image`, so files placed in `public/images/` are optimised
  and lazy-loaded automatically.
