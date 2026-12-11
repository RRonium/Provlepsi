"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Folder } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TEAM, type Member } from "@/lib/team";
import { LogoMark } from "./DotLogo";
import { Gauge } from "./Hud";
import { cx } from "./ui";

const N = TEAM.length;
const AUTOPLAY_MS = 7000;

/** Signed distance from the active slot, wrapped so the ring has no ends. */
function offsetOf(i: number, active: number) {
  let d = (((i - active) % N) + N) % N;
  if (d > N / 2) d -= N;
  return d;
}

function Placeholder() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <svg viewBox="0 0 100 120" className="h-[62%] text-white/25" aria-hidden>
        <rect x="1" y="1" width="98" height="118" fill="none" stroke="currentColor" strokeWidth=".6" />
        <line x1="1" y1="1" x2="99" y2="119" stroke="currentColor" strokeWidth=".5" />
        <line x1="99" y1="1" x2="1" y2="119" stroke="currentColor" strokeWidth=".5" />
      </svg>
      <span className="hud-label absolute bottom-[34%] !text-[9px] text-white/35">Photo pending</span>
    </div>
  );
}

function Card({ m, i, d, onPick }: { m: Member; i: number; d: number; onPick: () => void }) {
  const active = d === 0;
  const back = Math.abs(d) >= 2;
  const style = {
    transform: `translate(-50%, 0) translateX(calc(${d} * var(--step))) translateZ(${-Math.abs(d) * 220 - (back ? 260 : 0)}px) rotateY(${back ? 0 : -d * 24}deg)`,
    opacity: back ? 0.18 : active ? 1 : 0.62,
    filter: active ? "none" : `blur(${back ? 6 : 1.6}px)`,
    zIndex: 10 - Math.abs(d),
  } as const;
  return (
    <article
      style={style}
      onClick={active ? undefined : onPick}
      aria-hidden={!active}
      className={cx(
        "absolute top-0 left-1/2 w-[var(--card)] pt-[26px] transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.2,.75,.2,1)] [transform-style:preserve-3d] motion-reduce:transition-none",
        !active && "cursor-pointer",
      )}
    >
      {/* folder tab */}
      <div
        className={cx(
          "hud-tab hud-label absolute top-0 -left-px flex h-[26px] items-center gap-2 pr-8 pl-2.5 !text-[11px] transition-colors duration-700",
          active ? "bg-[#c9ccd1] text-[#0b0c0e]" : "bg-white/10 text-white/60",
        )}
      >
        <Folder className="size-3.5" strokeWidth={1.5} />
        {m.name}
      </div>

      <div className={cx("relative aspect-[4/5] overflow-hidden border transition-colors duration-700", active ? "border-white/25" : "border-white/10")}>
        <div className="absolute inset-0 bg-[linear-gradient(170deg,#1a1b1f,#0b0c0e_70%)]" />
        {m.photo ? (
          <>
            {/* grayscale halftone base */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized */}
            <img src={m.photo} alt={m.name} draggable={false} className="absolute inset-0 size-full object-cover [filter:grayscale(1)_contrast(1.15)_brightness(.72)]" />
            {/* colour pass revealed top-down by the scan line when the card becomes active */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={active ? `on-${i}` : `off-${i}`}
              src={m.photo}
              alt=""
              aria-hidden
              draggable={false}
              className={cx("absolute inset-0 size-full object-cover [filter:saturate(.85)_contrast(1.05)]", active ? "animate-[scanReveal_1.4s_.25s_cubic-bezier(.6,0,.3,1)_both]" : "[clip-path:inset(0_0_100%_0)]")}
            />
            {active && <div className="pointer-events-none absolute inset-x-0 top-0 h-px animate-[scanLine_1.4s_.25s_cubic-bezier(.6,0,.3,1)_both] bg-accent shadow-[0_0_14px_2px_var(--accent)]" />}
          </>
        ) : (
          <Placeholder />
        )}
        {/* dot screen, echoing the dot logo; fades on the active card */}
        <div
          className={cx(
            "pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(5,5,6,.55)_1px,transparent_1.7px)] [background-size:4px_4px] transition-opacity duration-1000",
            active ? "opacity-25" : "opacity-100",
          )}
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(5,5,6,.85))]" />

        {/* reticle */}
        <div className="pointer-events-none absolute top-[38%] left-1/2 size-3 -translate-x-1/2 rotate-45 border border-white/60" />
        <div className="hud-label pointer-events-none absolute top-3 left-3 !text-[9px] text-white/50">
          {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-4">
          <div className="hud-label flex items-center gap-2 !text-[10px] whitespace-nowrap text-white/70">
            <i className="size-2 bg-white/80" />
            Log {m.log} <span className="animate-pulse">_</span>
          </div>
        </div>
      </div>
    </article>
  );
}

const ICONS = {
  LinkedIn: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  GitHub:
    "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3z",
} as const;

function Social({ href, label }: { href: string; label: keyof typeof ICONS }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="group hud-label inline-flex h-10 items-center gap-2.5 border border-line-strong bg-white/[.04] pr-4 pl-3 !text-[10.5px] text-fg transition hover:border-white/50 hover:bg-white/10 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent [clip-path:polygon(0_0,calc(100%-8px)_0,100%_8px,100%_100%,0_100%)]"
    >
      <svg viewBox="0 0 24 24" className="size-[17px] fill-current text-muted transition group-hover:text-fg" aria-hidden>
        <path d={ICONS[label]} />
      </svg>
      {label}
      <ArrowUpRight className="size-3 text-faint max-sm:hidden transition group-hover:translate-x-px group-hover:-translate-y-px group-hover:text-accent" />
    </a>
  );
}

export function About() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((k: number) => setActive((a) => (((a + k) % N) + N) % N), []);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [active, paused, go]);

  const m = TEAM[active];

  return (
    <div data-theme="dark" className="relative min-h-svh overflow-hidden bg-[#050506] text-fg">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_62%,rgba(255,255,255,.06),transparent_70%)]" />

      <nav className="hud-label relative z-20 flex items-center gap-7 px-[max(3vw,16px)] py-5">
        <Link href="/" className="flex items-center gap-2.5 text-fg">
          <LogoMark className="h-4 w-5" />
          Prόvlepsi AI
        </Link>
        <div className="ml-auto flex gap-6 text-muted">
          <Link href="/" className="transition hover:text-fg">
            Studio
          </Link>
          <span className="text-fg">
            <span className="text-accent">■</span> Dev team
          </span>
        </div>
      </nav>

      <header className="relative z-10 mx-auto mt-2 max-w-[1100px] px-4 text-center">
        <div className="hud-label text-faint">Crew manifest · Section 07</div>
        <h1 className="mt-5 font-display font-light uppercase">
          <span className="block text-[clamp(15px,1.7vw,22px)] tracking-[0.32em] text-muted">The people behind</span>
          {/* same outlined wordmark and moving sheen as the landing hero */}
          <span className="relative mt-3 block text-[clamp(44px,8vw,112px)] leading-none font-bold tracking-[0.06em] whitespace-nowrap">
            <span className="bg-[linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.05))] bg-clip-text text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.32)] [filter:drop-shadow(0_0_22px_rgba(255,255,255,.12))_drop-shadow(0_6px_14px_rgba(0,0,0,.7))]">PRÓVLEPSI</span>
            <span aria-hidden className="sheen absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,.05))] bg-clip-text text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.7)]">
              PRÓVLEPSI
            </span>
          </span>
        </h1>
      </header>

      <Gauge className="pointer-events-none absolute top-[58%] left-[calc(-1*min(16vw,220px))] hidden w-[min(30vw,400px)] -translate-y-1/2 animate-[spin_90s_linear_infinite] text-white opacity-30 md:block motion-reduce:animate-none" />
      <Gauge className="pointer-events-none absolute top-[58%] right-[calc(-1*min(16vw,220px))] hidden w-[min(30vw,400px)] -translate-y-1/2 animate-[spin_90s_linear_infinite_reverse] text-white opacity-30 md:block motion-reduce:animate-none" />

      {/* carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Team"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={(e) => (drag.current = e.clientX)}
        onPointerUp={(e) => {
          if (drag.current === null) return;
          const dx = e.clientX - drag.current;
          drag.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        className="relative z-10 mx-auto mt-[clamp(28px,5vh,56px)] h-[calc(var(--card)*1.25+26px)] touch-pan-y select-none [--card:clamp(230px,24vw,340px)] [--step:min(29vw,400px)] [perspective:1800px] max-sm:[--card:66vw] max-sm:[--step:58vw]"
      >
        {TEAM.map((t, i) => (
          <Card key={t.name} m={t} i={i} d={offsetOf(i, active)} onPick={() => setActive(i)} />
        ))}
      </section>

      {/* projector: the active card stands on a lit row of dots */}
      <div aria-hidden className="relative z-0 mx-auto -mt-2 h-24 w-[min(80vw,560px)]">
        <div className="absolute inset-x-[18%] bottom-8 h-28 bg-[radial-gradient(ellipse_50%_100%_at_50%_100%,rgba(255,122,69,.22),transparent_70%)] blur-md" />
        <div className="absolute inset-x-0 bottom-8 flex justify-between px-[12%]">
          {Array.from({ length: 13 }, (_, k) => (
            <i key={k} className="size-1.5 rounded-full bg-white/40" style={{ opacity: 1 - Math.abs(k - 6) / 7, boxShadow: k === 6 ? "0 0 10px var(--accent)" : undefined, background: k === 6 ? "var(--accent)" : undefined }} />
          ))}
        </div>
        <div className="absolute inset-x-[8%] bottom-[30px] h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)]" />
      </div>

      {/* detail strip */}
      <section aria-live="polite" className="relative z-10 mx-auto mb-14 grid max-w-[1100px] gap-6 border-y border-line px-4 py-6 sm:px-6 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
        <div className="flex items-center gap-5">
          <div className="font-mono text-[44px] leading-none tracking-tight text-fg tabular">{String(active + 1).padStart(2, "0")}</div>
          <div key={active} className="animate-[fadeIn_.4s_ease-out]">
            <div className="text-[clamp(22px,2.6vw,30px)] leading-tight font-semibold tracking-tight">{m.name}</div>
            <div className="hud-label mt-1.5 !text-[11.5px] text-accent">{m.primary.join(" · ")}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {m.tags.map((f) => (
                <span key={f} className="hud-label border border-line px-2 py-1 !text-[9.5px] text-muted">
                  {f}
                </span>
              ))}
            </div>
            <p className="mt-3 max-w-[60ch] text-[14.5px] leading-relaxed text-muted">{m.bio}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 ">
          {m.linkedin || m.github ? (
            <>
              {m.linkedin && <Social href={m.linkedin} label="LinkedIn" />}
              {m.github && <Social href={m.github} label="GitHub" />}
            </>
          ) : (
            <span className="hud-label inline-flex h-10 items-center border border-dashed border-line px-4 !text-[10px] text-faint">Socials soon</span>
          )}
          <div className="flex gap-2">
          <button onClick={() => go(-1)} aria-label="Previous member" className="grid size-10 place-items-center border border-line text-muted transition hover:border-line-strong hover:text-fg">
            <ArrowLeft className="size-4" />
          </button>
          <button onClick={() => go(1)} aria-label="Next member" className="grid size-10 place-items-center border border-line text-muted transition hover:border-line-strong hover:text-fg">
            <ArrowRight className="size-4" />
          </button>
          </div>
        </div>
        <div className="flex gap-1.5 md:col-span-2">
          {TEAM.map((t, i) => (
            <button key={t.name} onClick={() => setActive(i)} aria-label={`Show ${t.name}`} className="relative h-[3px] flex-1 overflow-hidden bg-white/10">
              {i === active && <span key={`${active}-${paused}`} className={cx("absolute inset-0 origin-left bg-fg", paused ? "scale-x-100" : "animate-[fill_7s_linear_both]")} />}
              {i < active && <span className="absolute inset-0 bg-white/40" />}
            </button>
          ))}
        </div>
      </section>

      <p className="hud-label relative z-10 mx-auto max-w-[1100px] px-4 pb-8 !text-[9.5px] leading-relaxed text-faint sm:px-6">
        Prόvlepsi AI is built by a small team at the IDEAS, ISI Kolkata internship program. Use ← → or swipe to move between members. Every profile here is a work in progress, like every forecast.
      </p>
    </div>
  );
}
