import type { ThumbnailArt } from "@/types";

/**
 * Original animated line-art thumbnails for the six demo cards on the V2
 * interactive build.
 * Every drawing uses the shared `.s / .a / .as / .d` palette classes and a
 * staggered CSS keyframe so the grid feels alive without any JavaScript.
 */
export function ProjectArt({ art }: { art: ThumbnailArt }) {
  switch (art) {
    // Industrial IoT — seal-pot vessel with live level and pressure gauge
    case "telemetry":
      return (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          <rect className="s" x="52" y="40" width="80" height="100" rx="10" />
          <rect className="a t-level" x="59" y="82" width="66" height="51" rx="5" />
          <path className="s" d="M74 40V26h36v14" />
          <path className="d" d="M40 148h104" />
          <path className="as" d="M132 66h30v28h24" strokeDasharray="5 8" style={{ animation: "dash 1s linear infinite" }} />
          <circle className="s" cx="228" cy="76" r="36" />
          <path className="as" d="M228 44a32 32 0 0 0-27 15" opacity=".75" />
          <path className="as t-needle" d="M228 76L246 54" />
          <circle className="a" cx="228" cy="76" r="5" />
          <circle className="a t-zone" cx="276" cy="42" r="4" />
          <path className="as" d="M188 132h14l7-12 9 24 8-12h22" opacity=".9" />
          <path className="d" d="M188 148h96" />
        </svg>
      );

    // Industrial IoT — CNC spindle, tool path and OEE bars
    case "cnc":
      return (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          <rect className="s" x="40" y="36" width="150" height="100" rx="8" />
          <rect className="d" x="54" y="50" width="76" height="56" rx="4" />
          <rect className="s" x="82" y="52" width="20" height="24" rx="2" />
          <path className="a" d="M92 76l-7 16h14z" />
          <path className="as" d="M92 92l-10 12M92 92l10 12M92 92v16" opacity=".9" />
          <rect className="d" x="60" y="112" width="64" height="9" rx="2" />
          <path className="d" d="M66 128h52" />
          <circle className="s" cx="226" cy="62" r="17" />
          <path className="as t-needle-r" d="M226 62l10-9" />
          <circle className="s" cx="268" cy="62" r="17" />
          <path className="as" d="M268 62l-9-8" />
          <rect className="a t-eq" x="212" y="104" width="12" height="34" />
          <rect className="a t-eq" x="233" y="104" width="12" height="34" style={{ animationDelay: "0.25s" }} />
          <rect className="a t-eq" x="254" y="104" width="12" height="34" style={{ animationDelay: "0.5s" }} />
          <rect className="a t-eq" x="275" y="104" width="12" height="34" style={{ animationDelay: "0.75s" }} />
          <path className="s" d="M28 140h264" />
        </svg>
      );

    // GenAI — documents retrieved into a grounded answer
    case "rag":
      return (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          <rect className="s" x="36" y="54" width="46" height="62" rx="4" opacity=".45" />
          <rect className="s" x="44" y="46" width="46" height="62" rx="4" opacity=".7" />
          <rect className="s" x="52" y="38" width="48" height="66" rx="4" />
          <path className="d" d="M62 54h28M62 64h28M62 74h18" />
          <path className="a" d="M62 86h22v3H62z" />
          <path className="as" d="M104 72h30M104 96h30" strokeDasharray="4 8" style={{ animation: "dash 1.1s linear infinite" }} />
          <circle className="a t-zone" cx="146" cy="66" r="5" />
          <circle className="a t-zone" cx="160" cy="88" r="5" style={{ animationDelay: "0.4s" }} />
          <circle className="a t-zone" cx="142" cy="108" r="5" style={{ animationDelay: "0.8s" }} />
          <path className="s" d="M146 66l14 22-18 20" opacity=".5" />
          <path className="as" d="M168 88h22" />
          <rect className="s" x="192" y="44" width="92" height="68" rx="9" />
          <path className="s" d="M210 112l-8 15 20-15" />
          <path className="d" d="M204 62h66M204 74h52M204 86h60" />
          <rect className="a" x="192" y="58" width="4" height="36" />
        </svg>
      );

    // Analytics — MMM saturation curve over channel spend
    case "mmm":
      return (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          <path className="s" d="M42 34v112h236" />
          <rect className="s" x="60" y="102" width="22" height="38" />
          <rect className="s" x="96" y="84" width="22" height="56" />
          <rect className="a t-eq" x="132" y="64" width="22" height="76" />
          <rect className="s" x="168" y="92" width="22" height="48" />
          <rect className="s" x="204" y="74" width="22" height="66" />
          <rect className="s" x="240" y="52" width="22" height="88" />
          <path className="as" d="M58 132C104 88 150 66 276 58" />
          <circle className="a t-zone" cx="112" cy="84" r="4.5" />
          <circle className="a t-zone" cx="196" cy="65" r="4.5" style={{ animationDelay: "0.6s" }} />
          <circle className="s" cx="276" cy="58" r="4" />
          <path className="d" d="M60 146h212" />
          <path className="as" d="M104 158h44" opacity=".8" />
          <circle className="a" cx="148" cy="158" r="4" />
        </svg>
      );

    // STEM & Robotics — light-following rover with sensor eyes
    case "robot":
    default:
      return (
        <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
          <path className="s" d="M30 150h260" />
          <rect className="s" x="106" y="72" width="108" height="58" rx="15" />
          <circle className="s" cx="140" cy="96" r="11" />
          <circle className="s" cx="180" cy="96" r="11" />
          <circle className="a t-zone" cx="143" cy="98" r="4" />
          <circle className="a t-zone" cx="183" cy="98" r="4" style={{ animationDelay: "0.5s" }} />
          <path className="s" d="M160 72V52" />
          <circle className="a t-zone" cx="160" cy="46" r="6" />
          <circle className="s" cx="126" cy="136" r="12" />
          <circle className="s" cx="194" cy="136" r="12" />
          <circle className="a" cx="126" cy="136" r="3" />
          <circle className="a" cx="194" cy="136" r="3" />
          <path className="as t-zone" d="M38 84l56 10M38 99h56M38 114l56-10" />
          <path className="d" d="M226 84h20M226 96h14M226 108h20" />
          <circle className="a" cx="262" cy="96" r="4" />
        </svg>
      );
  }
}
