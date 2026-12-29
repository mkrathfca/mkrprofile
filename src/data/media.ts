/**
 * Shared research-profile and YouTube/media data for both portfolio versions:
 *  - V1 (3D desk-lamp portfolio at `/`)
 *  - V2 (interactive build at `/v2`, advisory brief at `/v2/advisor`)
 *
 * All thumbnails and channel avatars are self-hosted under `public/youtube/`
 * so neither version makes runtime requests to external image hosts.
 */

export const SCHOLAR_PROFILE = {
  name: "Google Scholar",
  label: "Google Scholar Profile",
  url: "https://scholar.google.com/citations?user=imonCZcAAAAJ&hl=en",
  description:
    "Peer-reviewed publications, citations and h-index across IoT, deep learning and AI.",
} as const;

export type MediaItemKind = "video" | "short";

export interface MediaItem {
  id: string;
  title: string;
  kind: MediaItemKind;
  /** Display duration (e.g. `6:16`) for long-form videos; omitted for Shorts. */
  duration?: string;
  /** Self-hosted 16:9 thumbnail under `public/youtube/`. */
  thumb: string;
  /** Canonical YouTube watch or Shorts URL. */
  url: string;
}

export interface MediaExtraLink {
  label: string;
  url: string;
}

export interface YouTubeChannel {
  id: string;
  name: string;
  handle: string;
  url: string;
  tagline: string;
  description: string;
  /** Self-hosted avatar under `public/youtube/`. */
  avatar: string;
  items: MediaItem[];
  extraLink?: MediaExtraLink;
}

function video(
  id: string,
  title: string,
  thumb: string,
  duration: string,
): MediaItem {
  return {
    id,
    title,
    kind: "video",
    duration,
    thumb: `/youtube/${thumb}.jpg`,
    url: `https://www.youtube.com/watch?v=${id}`,
  };
}

function short(id: string, title: string, thumb: string): MediaItem {
  return {
    id,
    title,
    kind: "short",
    thumb: `/youtube/${thumb}.jpg`,
    url: `https://www.youtube.com/shorts/${id}`,
  };
}

export const YOUTUBE_CHANNELS: YouTubeChannel[] = [
  {
    id: "rathmanas",
    name: "MKR Matrix",
    handle: "@rathmanas",
    url: "https://www.youtube.com/@rathmanas",
    tagline: "Videos & Shorts by Manas Kumar Rath",
    description:
      "A mix of ESP32 & Blynk IoT builds, OpenCode AI coding, live OSINT mapping, Odia poetry and Puri's Sital Sasthi Haveli Bana.",
    avatar: "/youtube/avatar-rathmanas.jpg",
    items: [
      video(
        "Mk3rs8HCsBI",
        "No ESP32? No Problem! Live Blynk Cloud IoT + Wokwi Simulation",
        "rathmanas-01",
        "0:58",
      ),
      video(
        "TmXDY1FTGg4",
        "I Built a Java + MySQL App with AI — No Manual Coding! | OpenCode.",
        "rathmanas-02",
        "6:16",
      ),
      short(
        "zghx0xVlGHU",
        "Live Global OSINT & Satellite Map in Action | OSIRIS Real-Time Dashboard",
        "rathmanas-04",
      ),
      video(
        "3wMVnM-TUj8",
        "Deepa: An Odia Poem on Sacrifice - Manorama Mishra",
        "rathmanas-03",
        "3:13",
      ),
      short(
        "kP4bXjHx2f0",
        "ESP8266 Smartwatch | Control Clock, Live Weather & OLED Display from Your Phone! 📱🔥 #Shorts",
        "rathmanas-05",
      ),
      short(
        "16LKFCkTf6I",
        "ପୁରୀ ଶାସନ ଗ୍ରାମର ପ୍ରସିଦ୍ଧ ହାବେଳି ବାଣ ୨୦୨୬ | Sital Sasthi Haveli Bana Puri",
        "rathmanas-06",
      ),
    ],
  },
  {
    id: "cygnimax",
    name: "Cygnimax NextGen",
    handle: "@cygnimax",
    url: "https://www.youtube.com/@cygnimax",
    tagline: "STEM, IoT & modern AI coding",
    description:
      "Odia-language Arduino & IoT tutorials, the STEM robotics kit and step-by-step OpenCode AI coding setup on Windows.",
    avatar: "/youtube/avatar-cygnimax.jpg",
    items: [
      video(
        "YmH9VAXX66A",
        "OpenCode V2 on Windows: Free AI Models + VS Code Website Build!",
        "cygnimax-01",
        "2:18",
      ),
      video(
        "fX9rRBcfjwc",
        "Light Follower Robot 🤖 | Episode 4 | STEM Robotics Kit | Odia",
        "cygnimax-03",
        "5:41",
      ),
      short(
        "Jyu5Q6msXSQ",
        "How to Setup Arduino IDE & Fix Nano Upload Error! 🚀 | Ep 1 #Shorts",
        "cygnimax-05",
      ),
      video(
        "S7m9EABXEcw",
        "Stop Paying for AI Coding! 😮 Setup OpenCode FREE on Windows + VS Code",
        "cygnimax-02",
        "6:37",
      ),
      video(
        "3egVD5T1TWw",
        "Start Your IoT Journey | Episode-1 | Odia",
        "cygnimax-04",
        "14:11",
      ),
      short(
        "EKgPySWslUA",
        "Stop Paying for AI Coding! 😱 Try OpenCode FREE on Windows 🔥 #Shorts #coding",
        "cygnimax-06",
      ),
    ],
  },
  {
    id: "bnspur",
    name: "Biranarasinghpur",
    handle: "@bnspur",
    url: "https://www.youtube.com/@bnspur",
    tagline: "Village cultural committee",
    description:
      "Sangeetayana films and recordings from Biranarasinghpur, Puri — devotional songs, cultural programmes and the village Milan Utsav.",
    avatar: "/youtube/avatar-bnspur.jpg",
    items: [
      video(
        "xXiZMpy5Nng",
        "Sangeetayana - Patita Jananku Uddhariba Pain - Manas Rath",
        "bnspur-01",
        "3:14",
      ),
      video(
        "kiBXLF8K4YI",
        "Sangeetayana - Singhabahini Shakti Pradayini Maa- Swarup and Manas",
        "bnspur-02",
        "4:40",
      ),
      video(
        "09Eab2kEQqM",
        "Sangeetayana - BANCHI MU RAHICHI TUMAKU NEI - Anupama Mishra",
        "bnspur-03",
        "7:01",
      ),
      video(
        "Pj9ylA9reL0",
        "ମୋ ଗାଁ ବୀରନରସିଂହପୁର ମିଳନ ଉତ୍ସବ (ଚତୁର୍ଥ) - ୨୦୨୬",
        "bnspur-04",
        "1:26:29",
      ),
    ],
    extraLink: {
      label: "Sangeetayana",
      url: "https://sangeet-psi.vercel.app/",
    },
  },
  {
    id: "narayana",
    name: "Narayana Mohapatra",
    handle: "@NarayanaMohapatra",
    url: "https://www.youtube.com/@NarayanaMohapatra",
    tagline: "Odia bhajan videos & studio recordings",
    description:
      "Devotional bhajans by renowned Odia singers, including Manas's own singing; most videos are produced by him.",
    avatar: "/youtube/avatar-narayana.jpg",
    items: [
      video(
        "saxHUI81P4Q",
        "ଶ୍ରୀହରି ଦିଅ ଶ୍ରୀପଦ ଧୂଳି | Srihari Dia Sripada Dhuli | Soulful Odia Bhajan | Manas Rath",
        "narayana-01",
        "7:12",
      ),
      video(
        "CGMdzeyCA_0",
        "ସାକ୍ଷୀଗୋପାଳଙ୍କ ଜଣାଣ (Sakhi Gopala Janana) by Manas Rath",
        "narayana-02",
        "22:10",
      ),
      video(
        "xL7gie9Stkc",
        "JAYA JAGADISHA HARE ଜୟ ଜଗଦୀଶ ହରେ",
        "narayana-03",
        "10:13",
      ),
      video(
        "cgCTX8EGexA",
        "ଭଜରେ ହୃଦ ମନ୍ଦିରେ Bhajare Hruda Mandire",
        "narayana-04",
        "6:58",
      ),
      video(
        "w-Ca0OSimtg",
        "ପ୍ରୀତି ପରାଶ, କଲେ ଜୀବନ ହୋଇବ ସରସ (PRITI PARASH) by Arabinda Mishra",
        "narayana-05",
        "7:13",
      ),
      video(
        "FtjJ1TDiVFE",
        "ମେଘମାଳା ମହାପାତ୍ର - ଡାକେ ଦୁଆରେ ହେ ଦେଖାଦିଅ",
        "narayana-06",
        "7:02",
      ),
    ],
  },
];

/** Accessible label for a media thumbnail link. */
export function mediaItemLabel(item: MediaItem): string {
  const kind = item.kind === "short" ? "Short" : "Video";
  const duration = item.duration ? `, ${item.duration}` : "";
  return `${item.title} — YouTube ${kind}${duration}`;
}
