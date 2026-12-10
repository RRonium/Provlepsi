"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useStudio } from "@/store/studio";
import { DotLogo, LogoMark } from "./DotLogo";
import { Gauge, TabPanel } from "./Hud";
import { cx } from "./ui";

const PHASES = ["Raw series", "Fitting", "Forecast"] as const;

function useDemoSeries() {
  const [series, setSeries] = useState<number[]>(() => Array.from({ length: 60 }, (_, i) => 50 + i * 0.5 + Math.sin(i / 3) * 8 + ((i * 37) % 7)));
  useEffect(() => {
    const id = setInterval(() => setSeries((s) => [...s.slice(1), s[s.length - 1] + 0.5 + (Math.random() - 0.5) * 9]), 700);
    return () => clearInterval(id);
  }, []);
  return series;
}

function Spark({ series }: { series: number[] }) {
  const w = 220,
    h = 92,
    mn = Math.min(...series) - 4,
    mx = Math.max(...series) + 12;
  const X = (i: number) => 8 + (i * (w - 16)) / (series.length + 11);
  const Y = (v: number) => h - 8 - ((v - mn) / (mx - mn)) * (h - 16);
  const L = series.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-[92px] w-full" aria-hidden>
      {[1, 2, 3].map((g) => (
        <line key={g} x1={0} x2={w} y1={(h * g) / 4} y2={(h * g) / 4} stroke="rgba(255,255,255,.06)" />
      ))}
      <polyline points={series.map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="#cfd2d6" strokeWidth={1.2} />
      <line x1={X(L)} y1={Y(series[L])} x2={X(L + 11)} y2={Y(series[L] + 8)} stroke="var(--accent)" strokeDasharray="2 3" strokeWidth={1.2} />
    </svg>
  );
}

function useDemoLog() {
  const [lines, setLines] = useState<{ k: number; m: string; r: string; best: boolean; fold: number }[]>([]);
  useEffect(() => {
    let k = 0;
    const id = setInterval(() => {
      k++;
      const m = ["linear", "ridge", "lasso", "rf", "arima", "lstm"][k % 6];
      setLines((l) => [...l.slice(-7), { k, m, r: (300 + Math.random() * 200).toFixed(1), best: Math.random() < 0.12, fold: 1 + (k % 5) }]);
    }, 420);
    return () => clearInterval(id);
  }, []);
  return lines;
}

export function Landing({ onEnter }: { onEnter: () => void }) {
  const python = useStudio((s) => s.python);
  const engineKind = useStudio((s) => s.engineKind);
  const series = useDemoSeries();
  const log = useDemoLog();
  const [phase, setPhase] = useState<{ p: 0 | 1 | 2 }>({ p: 0 });
  const onPhase = useCallback((p: 0 | 1 | 2) => setPhase({ p }), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" && (document.activeElement === document.body || !document.activeElement)) onEnter();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onEnter]);

  const engineLabel = useMemo(() => {
    const where = engineKind === "local" ? "Local Python" : "Pyodide";
    return python.status === "ready" ? `${where} ready` : python.status === "loading" ? `${where} loading` : python.status === "error" ? `${where} error` : `${where} standby`;
  }, [engineKind, python.status]);

  return (
    <section data-theme="dark" className="relative h-svh min-h-[620px] overflow-hidden bg-[#050506] text-fg">
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[min(46vw,640px)] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,255,255,.025),rgba(255,255,255,.01)_60%,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[9%] text-center font-display text-[clamp(60px,14vw,220px)] leading-none font-bold tracking-[-0.02em] whitespace-nowrap">
        <span className="text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.08)]">PRÓVLEPSI</span>
        {/* the same word, brighter, revealed only where the moving light band passes */}
        <span className="sheen absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,.05))] bg-clip-text text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.7)]">
          PRÓVLEPSI
        </span>
      </div>

      <div className="absolute inset-0">
        <DotLogo onPhase={onPhase} className="absolute inset-0 size-full cursor-crosshair" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_48%,transparent_40%,rgba(0,0,0,.75)_100%)]" />

      <nav className="hud-label absolute inset-x-0 top-0 z-10 flex items-center gap-7 px-[max(3vw,16px)] py-5">
        <span className="flex items-center gap-2.5 text-fg">
          <LogoMark className="h-4 w-5" />
          Prόvlepsi AI
        </span>
        <div className="mx-auto hidden gap-7 text-muted md:flex">
          {["Upload", "Explore", "Prepare", "Models", "Train", "Results"].map((s) => (
            <button key={s} onClick={onEnter} className="uppercase transition hover:text-fg">
              {s}
            </button>
          ))}
        </div>
        <span className="ml-auto flex items-center gap-2 border border-line px-3 py-1.5 text-muted md:ml-0">
          <i className={cx("size-1.5", python.status === "ready" ? "bg-good shadow-[0_0_8px_var(--good)]" : python.status === "error" ? "bg-bad" : "bg-faint")} />
          {engineLabel}
        </span>
      </nav>

      <Gauge className="pointer-events-none absolute top-1/2 left-[calc(-1*min(18vw,230px))] hidden w-[min(30vw,380px)] -translate-y-1/2 animate-[spin_90s_linear_infinite] text-white opacity-35 md:block motion-reduce:animate-none" />
      <Gauge className="pointer-events-none absolute top-1/2 right-[calc(-1*min(18vw,230px))] hidden w-[min(30vw,380px)] -translate-y-1/2 animate-[spin_90s_linear_infinite_reverse] text-white opacity-35 md:block motion-reduce:animate-none" />

      <TabPanel label="Series A/1 · demo" className="absolute top-[28%] left-[6vw] z-10 hidden w-[220px] lg:block">
        <Spark series={series} />
        <div className="hud-label flex justify-between border-t border-line px-2 py-1.5 !text-[9.5px] text-faint">
          <span>sales.csv</span>
          <span>n=144</span>
        </div>
      </TabPanel>

      <TabPanel label="Log: 314 _ F" className="absolute top-[36%] right-[5vw] z-10 hidden w-[250px] lg:block">
        <div className="hud-label h-[132px] overflow-hidden px-2.5 py-2 !text-[9.5px] leading-[1.65] whitespace-pre text-muted">
          {log.map((l) => (
            <div key={l.k}>
              {l.best ? (
                <>
                  <span className="text-accent">▲ best</span> <b className="font-medium text-fg">{l.m}</b> rmse {l.r}
                </>
              ) : (
                <>
                  [{l.m.padEnd(6)}] fold {l.fold}/5 rmse <b className="font-medium text-fg">{l.r}</b>
                </>
              )}
            </div>
          ))}
          <span className="animate-pulse">_</span>
        </div>
        <div className="hud-label flex justify-between border-t border-line px-2 py-1.5 !text-[9.5px] text-faint">
          <span>Engine: in-browser</span>
          <span>demo feed</span>
        </div>
      </TabPanel>

      <div className="hud-label absolute top-[78%] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-muted max-sm:top-auto max-sm:bottom-[22%]">
        ■ <b className="font-medium text-fg">{PHASES[phase.p]}</b>
      </div>

      <button
        onClick={onEnter}
        className="hud-cut hud-label absolute bottom-[9.5%] left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 border border-white/20 bg-white/[.03] px-6 py-3 whitespace-nowrap text-[#c9ccd1] transition hover:bg-white/10 hover:text-white focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent max-sm:bottom-[13%]"
      >
        Press <kbd className="bg-white/15 px-2 py-0.5 font-mono text-white">Enter</kbd> to open studio
      </button>

      <Link
        href="/about/"
        className="hud-label group absolute right-[max(3vw,16px)] bottom-5 z-20 flex items-center gap-2 border border-line px-3 py-1.5 text-muted transition hover:border-line-strong hover:text-fg"
      >
        <i className="size-1.5 bg-accent shadow-[0_0_8px_var(--accent)]" />
        Dev team
        <span className="transition group-hover:translate-x-0.5">→</span>
      </Link>

      <p className="hud-label absolute inset-x-0 bottom-6 z-10 hidden text-center !text-[9.5px] leading-relaxed text-faint md:block">
        Your data never leaves this device. Parsing, cleaning and training all run in this tab.
      </p>
    </section>
  );
}
