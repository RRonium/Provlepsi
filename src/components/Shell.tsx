"use client";
import { Check, Cpu, Moon, ShieldCheck, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { STEPS, useStudio, type Step } from "@/store/studio";
import { cx } from "./ui";
import { LogoMark } from "./DotLogo";
import { Barcode, Timecode } from "./Hud";
import { EngineMenu } from "./EngineMenu";

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 text-left" aria-label="Prόvlepsi home">
      <LogoMark className="h-5 w-6" />
      <div className="leading-none">
        <div className="hud-label !text-[11.5px] font-medium whitespace-nowrap text-fg">Prόvlepsi AI</div>
        <div className="hud-label mt-1 hidden !text-[9px] text-faint sm:block">Time-series AutoML studio</div>
      </div>
    </button>
  );
}

function Stepper() {
  const step = useStudio((s) => s.step);
  const maxStep = useStudio((s) => s.maxStep);
  const go = useStudio((s) => s.go);
  return (
    <nav aria-label="Workflow" className="flex items-center gap-1 overflow-x-auto">
      {STEPS.map((label, i) => {
        const done = i < step || (i <= maxStep && i !== step);
        const active = i === step;
        const reachable = i <= maxStep;
        return (
          <button
            key={label}
            disabled={!reachable}
            onClick={() => go(i as Step)}
            aria-current={active ? "step" : undefined}
            className={cx(
              "hud-label group flex h-8 shrink-0 items-center gap-2 border pr-3.5 pl-2 font-medium transition [clip-path:polygon(0_0,calc(100%-8px)_0,100%_8px,100%_100%,0_100%)]",
              active ? "border-line-strong bg-[color-mix(in_srgb,var(--fg)_9%,transparent)] text-fg" : reachable ? "border-transparent text-muted hover:text-fg" : "border-transparent text-faint",
            )}
          >
            <span className={cx("tabular", active ? "text-accent" : done ? "text-good" : "text-faint")}>
              {done && !active ? <Check className="size-3" /> : String(i + 1).padStart(2, "0")}
            </span>
            <span className={cx(!active && "hidden md:inline")}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Shell({ children, onHome }: { children: ReactNode; onHome?: () => void }) {
  const theme = useStudio((s) => s.theme);
  const toggleTheme = useStudio((s) => s.toggleTheme);
  const python = useStudio((s) => s.python);
  const engineKind = useStudio((s) => s.engineKind);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const dot = python.status === "ready" ? "bg-good" : python.status === "loading" ? "bg-warn pulse-ring" : python.status === "error" ? "bg-bad" : "bg-faint";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-4 px-4 sm:px-6">
          <Logo onClick={onHome} />
          <div className="mx-auto min-w-0">
            <Stepper />
          </div>
          <div className="relative flex items-center gap-1.5">
            <button
              onClick={() => setMenu((m) => !m)}
              className="hud-label flex h-8 items-center gap-2 border border-line bg-panel px-3 text-muted transition hover:border-line-strong hover:text-fg"
              title={python.message || "Python engine"}
            >
              <span className={cx("size-1.5", dot)} />
              <Cpu className="size-3.5" />
              <span className="hidden lg:inline">{engineKind === "local" ? "Local Python" : "In-browser"}</span>
            </button>
            {menu && <EngineMenu onClose={() => setMenu(false)} />}
            <button onClick={toggleTheme} aria-label="Toggle theme" className="grid size-8 place-items-center border border-transparent text-muted transition hover:border-line hover:text-fg">
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      <footer className="border-t border-line">
        <div className="hud-label mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 !text-[9.5px] text-faint sm:px-6">
          <span className="flex items-center gap-4 text-muted">
            <Barcode />
            <Timecode className="text-[16px] text-fg" />
            <span className="leading-[1.35]">
              Prόvlepsi / v2.0
              <br />
              <span className="text-faint">IDEAS, ISI Kolkata internship project</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-good" /> Your data never leaves this device. Parsing, cleaning and training all run locally.
          </span>
        </div>
      </footer>
    </div>
  );
}
