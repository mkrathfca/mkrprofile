import Link from "next/link";

/**
 * Editorial V1 header. The top-right "Switch to V2" pill is anchored to the
 * header itself (not floating over the page); on narrow screens it drops into
 * flow at the top-right so it never overlaps the title.
 */
export function V1Header() {
  return (
    <header className="relative z-20 w-full max-w-[1040px] flex flex-col items-center select-none mt-1">
      <Link
        href="/v2"
        className="v1-switch-link"
        title="Open V2 — Interactive build & advisory brief"
      >
        <span>Switch to V2</span>
        <svg
          className="w-3 h-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
          />
        </svg>
      </Link>

      <h1 className="editorial-title text-3xl sm:text-4xl md:text-[2.75rem] font-medium leading-tight text-center">
        Manas Kumar Rath
      </h1>
      <div className="flex items-center justify-center gap-3 mt-1.5 max-w-full">
        <span className="h-px w-4 sm:w-10 bg-white/10 shrink-0"></span>
        <p className="editorial-sub text-[8.5px] sm:text-[10.5px] uppercase font-medium text-center leading-relaxed">
          AI &amp; Technology Advisor • Generative AI, Agentic AI &amp; Industrial IoT
        </p>
        <span className="h-px w-4 sm:w-10 bg-white/10 shrink-0"></span>
      </div>
      <p className="v1-tagline editorial-sub text-[8px] sm:text-[9.5px] uppercase font-medium text-center mt-1.5">
        Think. Architect. Build. Demonstrate.
      </p>
    </header>
  );
}
