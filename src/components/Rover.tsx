"use client";
import Link from "next/link";

/** Original little data rover: a screen-headed bot on three wheels whose display shows the logo's forecast line. */
function RoverSvg() {
  return (
    <svg viewBox="0 0 96 72" className="h-[78px] w-[104px] overflow-visible" aria-hidden>
      {/* antenna with ember tip */}
      <line x1="66" y1="12" x2="72" y2="2" stroke="#d9dbdf" strokeWidth="1.4" />
      <circle cx="72.5" cy="2" r="2.2" className="fill-accent" />
      {/* screen head */}
      <rect x="34" y="11" width="44" height="30" rx="5" fill="#0c0d0f" stroke="#d9dbdf" strokeWidth="1.6" />
      <rect x="39" y="16" width="34" height="20" rx="2" fill="#16171a" />
      <g className="rover-screen">
        <circle cx="43" cy="31" r="1.4" fill="#e4e6e9" />
        <circle cx="49" cy="26" r="1.4" fill="#e4e6e9" />
        <circle cx="55" cy="29" r="1.4" fill="#e4e6e9" />
        <circle cx="61" cy="22.5" r="1.4" fill="#e4e6e9" />
        <circle cx="65.5" cy="20.5" r="1.1" className="fill-accent" />
        <circle cx="69.5" cy="18.5" r="1.1" className="fill-accent" />
      </g>
      {/* neck + body */}
      <rect x="50" y="41" width="10" height="5" fill="#9a9da3" />
      <path d="M14 46 H84 a4 4 0 0 1 4 4 V56 H10 V50 a4 4 0 0 1 4 -4 Z" fill="#e4e6e9" />
      <path d="M14 46 H84 a4 4 0 0 1 4 4 V49 H10 a4 4 0 0 1 4 -3 Z" fill="#fff" opacity=".6" />
      <rect x="16" y="50" width="22" height="2" rx="1" fill="#0c0d0f" opacity=".55" />
      <rect x="16" y="50" width="9" height="2" rx="1" className="fill-accent" />
      {/* rear lamp */}
      <rect x="10" y="49" width="3" height="5" fill="#0c0d0f" />
      {/* wheels */}
      {[22, 49, 76].map((cx) => (
        <g key={cx} className="rover-wheel" style={{ transformOrigin: `${cx}px 63px` }}>
          <circle cx={cx} cy="63" r="8" fill="#0c0d0f" stroke="#d9dbdf" strokeWidth="1.6" />
          <line x1={cx - 5} y1="63" x2={cx + 5} y2="63" stroke="#d9dbdf" strokeWidth="1.2" />
          <line x1={cx} y1="58" x2={cx} y2="68" stroke="#d9dbdf" strokeWidth="1.2" />
          <circle cx={cx} cy="63" r="1.6" fill="#d9dbdf" />
        </g>
      ))}
    </svg>
  );
}

/** Rover that drives back and forth along the landing footer; the whole thing links to the dev team page. */
export function Rover() {
  return (
    <div className="pointer-events-none absolute inset-x-[max(3vw,16px)] bottom-[22px] z-20 h-[116px]">
      {/* ground line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-[repeating-linear-gradient(90deg,rgba(255,255,255,.22)_0_2px,transparent_2px_7px)]" />
      <Link href="/about/" aria-label="Meet the Devs" className="rover-drive group pointer-events-auto absolute bottom-[1px] flex w-[140px] flex-col items-center focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent">
        <span className="hud-label relative mb-2 border border-white/25 bg-[#0b0c0e]/90 px-2.5 py-1 !text-[10px] whitespace-nowrap text-white/85 transition group-hover:border-white/60 group-hover:text-white">
          Meet the Devs <span className="text-accent">→</span>
          <i className="absolute -bottom-[5px] left-1/2 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/25 bg-[#0b0c0e] group-hover:border-white/60" />
        </span>
        <span className="rover-flip block">
          <span className="rover-bob block">
            <RoverSvg />
          </span>
        </span>
      </Link>
    </div>
  );
}
