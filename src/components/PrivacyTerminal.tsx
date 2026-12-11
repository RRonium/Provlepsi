"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cx } from "./ui";

type Line = { k?: string; v: string; href?: string; tone?: "ok" | "accent" | "muted" | "fg" };
type Section = { id: string; cmd: string; lines: Line[] };

const REPO = "https://github.com/RRonium/Provlepsi";

// Every line here is checked against the code: csv.ts / preprocess.ts (parse, clean),
// workers/pyodide.worker.mjs + python/provlepsi_runner.py (Python models), engines/tf.worker.ts
// (deep models), lib/storage.ts (IndexedDB), store/studio.ts (localStorage), python/local_server.py.
const SECTIONS: Section[] = [
  {
    id: "info",
    cmd: "provlepsi --about",
    lines: [
      { v: "Prόvlepsi AI: a privacy-first time-series AutoML studio.", tone: "fg" },
      { k: "what it does", v: "upload a CSV, explore it, choose how to clean it, then train and compare forecasting models side by side" },
      { k: "models", v: "classical stats (ARIMA), machine learning (regressions, forests, boosting, LDA/QDA) and deep learning (LSTM, GRU, Transformer)" },
      { k: "results", v: "leaderboard, forecast charts, feature importance, a prediction playground and CSV downloads" },
      { k: "privacy", v: "your data never leaves this device: no uploads, no server, no account", tone: "ok" },
      { k: "origin", v: "built for the IDEAS (ISI Kolkata) summer internship, 2026", tone: "muted" },
    ],
  },
  {
    id: "execution",
    cmd: "provlepsi trace --execution",
    lines: [
      { k: "[1] read", v: "File.text() reads the CSV from your disk inside the browser" },
      { k: "[2] parse", v: "PapaParse on the main thread; column types and date formats inferred in TypeScript" },
      { k: "[3] clean", v: "missing values, outlier clipping, encoding, scaling and a chronological train/test split; limits fit on the training window only" },
      { k: "[4] python", v: "Pyodide (CPython on WebAssembly) in a Web Worker runs pandas, scikit-learn and statsmodels; the model scripts are fed UI values by in-memory AST rewriting" },
      { k: "[5] deep", v: "TensorFlow.js in a second Web Worker, WebGL backend with CPU fallback, live loss curves over Comlink" },
      { k: "[6] storage", v: "IndexedDB (idb-keyval) keeps your last 12 datasets; localStorage keeps preferences only" },
      { k: "[7] render", v: "metrics and Plotly charts drawn in the page", tone: "ok" },
      { k: "stack", v: "Next.js 16 static export, React 19, TypeScript, Tailwind CSS 4, Zustand", tone: "muted" },
    ],
  },
  {
    id: "network",
    cmd: "provlepsi net --audit",
    lines: [
      { k: "GET  app", v: "the page itself and its scripts" },
      { k: "GET  cdn.jsdelivr.net", v: "Pyodide runtime + Python packages (code only, cached by the browser)" },
      { k: "POST your rows", v: "never", tone: "ok" },
      { k: "verify", v: "open DevTools → Network while training: no request carries your data", tone: "muted" },
    ],
  },
  {
    id: "local",
    cmd: "provlepsi engine --local",
    lines: [
      { k: "status", v: "optional, off unless you pick it in the engine menu", tone: "muted" },
      { k: "start", v: "python python/local_server.py" },
      { k: "binds", v: "127.0.0.1:8765 only: not reachable from the network", tone: "ok" },
      { k: "runs", v: "only the model files in python/models" },
      { k: "path", v: "this tab → your own computer, nowhere else", tone: "accent" },
    ],
  },
  {
    id: "contribute",
    cmd: "provlepsi contribute",
    lines: [
      { v: "Prόvlepsi is open source. Issues and pull requests are welcome.", tone: "fg" },
      { k: "repo", v: "github.com/RRonium/Provlepsi", href: REPO, tone: "accent" },
      { k: "[1] fork", v: "fork the repo on GitHub, then git clone your fork" },
      { k: "[2] run", v: "npm install && npm run dev → http://localhost:3000" },
      { k: "[3] branch", v: "git checkout -b feat/your-idea" },
      { k: "[4] check", v: "npm run typecheck && npm run lint (and npm run test:py for Python changes)" },
      { k: "[5] commit", v: "one line: feat: / fix: / update: / chore: + a short description" },
      { k: "[6] pr", v: "push your branch and open a pull request against main" },
      { k: "note", v: "the original model scripts in python/models are hash-pinned: build on them, don't edit them", tone: "muted" },
    ],
  },
];

const TONE = { ok: "text-good", accent: "text-accent", muted: "text-faint", fg: "text-fg" } as const;

const motionQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (on) => {
      const m = matchMedia(motionQuery);
      m.addEventListener("change", on);
      return () => m.removeEventListener("change", on);
    },
    () => matchMedia(motionQuery).matches,
    () => false,
  );
}

/** Reveals `total` items one at a time; restarts when `key` changes. */
function useReveal(total: number, key: string, step = 90) {
  const reduced = useReducedMotion();
  const [st, setSt] = useState({ key, n: 0 });
  useEffect(() => {
    if (reduced) return;
    // time-based so a busy main thread catches up instead of stalling
    const t0 = performance.now();
    const id = setInterval(() => {
      const i = Math.min(total, Math.floor((performance.now() - t0) / step) + 1);
      setSt({ key, n: i });
      if (i >= total) clearInterval(id);
    }, step / 2);
    return () => clearInterval(id);
  }, [total, key, step, reduced]);
  return reduced ? total : st.key === key ? st.n : 0;
}

function Report({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState(0);
  const sec = SECTIONS[tab];
  const shown = useReveal(sec.lines.length + 1, sec.id, 80);
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    tabs.current[tab]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);

  const go = useCallback((i: number) => {
    const t = (i + SECTIONS.length) % SECTIONS.length;
    setTab(t);
    tabs.current[t]?.focus();
  }, []);

  useEffect(() => {
    tabs.current[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && box.current) {
        // keep focus inside the window
        const f = box.current.querySelectorAll<HTMLElement>("button, a[href]");
        const first = f[0],
          last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      } else if (/^[1-5]$/.test(e.key)) {
        go(Number(e.key) - 1);
      }
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [onClose, go]);

  return (
    <div data-theme="dark" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 animate-[fadeIn_.18s_ease-out] sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="privacy-title" className="relative flex max-h-[min(640px,92svh)] w-full max-w-[760px] flex-col pt-[19px] text-fg">
        <div className="hud-tab hud-label absolute top-0 -left-px flex h-[19px] items-center gap-1.5 bg-[color-mix(in_srgb,var(--fg)_14%,transparent)] pr-6 pl-2 !text-[10px] text-fg">
          <span className="text-accent">⌐</span>
          <span id="privacy-title">Prόvlepsi terminal · local_only</span>
        </div>
        <div className="hud-corners flex min-h-0 flex-1 flex-col border border-white/25 bg-[#08090a] shadow-[0_30px_120px_rgba(0,0,0,.8)]">
          <div className="flex items-stretch border-b border-line">
            <div role="tablist" aria-label="Privacy topics" className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
              {SECTIONS.map((s, i) => (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`ptab-${s.id}`}
                  aria-selected={i === tab}
                  aria-controls="privacy-panel"
                  tabIndex={i === tab ? 0 : -1}
                  onClick={() => setTab(i)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") go(tab + 1);
                    else if (e.key === "ArrowLeft") go(tab - 1);
                  }}
                  className={cx(
                    "hud-label shrink-0 border-r border-line px-2.5 py-2.5 sm:px-3.5 !text-[10px] transition focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                    i === tab ? "bg-white/[.07] text-fg shadow-[inset_0_-1px_0_var(--accent)]" : "text-faint hover:bg-white/[.03] hover:text-muted",
                  )}
                >
                  <span className="mr-1.5 text-faint">{i + 1}</span>
                  {s.id}
                </button>
              ))}
            </div>
            <button onClick={onClose} aria-label="Close terminal" className="hud-label flex shrink-0 items-center gap-2 border-l border-line px-3.5 !text-[10px] text-muted transition hover:bg-white/10 hover:text-fg focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <kbd className="max-sm:hidden bg-white/10 px-1.5 py-0.5 font-mono">Esc</kbd>✕
            </button>
          </div>

          <div id="privacy-panel" role="tabpanel" aria-labelledby={`ptab-${sec.id}`} className="min-h-[300px] overflow-y-auto px-4 py-4 font-mono text-[11.5px] leading-[1.7] sm:px-6 sm:py-5 sm:text-[13px]">
            <div className="text-muted">
              <span className="text-good">local@provlepsi</span>
              <span className="text-faint">:~$ </span>
              <span className="text-fg">{sec.cmd}</span>
            </div>
            <div className="mt-2 space-y-1">
              {sec.lines.slice(0, Math.max(0, shown - 1)).map((l, i) => (
                <div key={sec.id + i} className="grid animate-[fadeIn_.25s_ease-out] gap-x-4 sm:grid-cols-[180px_1fr]">
                  {l.k ? <span className="text-faint">{l.k}</span> : null}
                  <span className={cx(l.tone ? TONE[l.tone] : "text-muted", !l.k && "sm:col-span-2")}>
                    {l.href ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-4 hover:decoration-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent">
                        {l.v} ↗
                      </a>
                    ) : (
                      l.v
                    )}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 text-faint">
              {shown > sec.lines.length && (
                <>
                  <span className="text-good">local@provlepsi</span>:~${" "}
                </>
              )}
              <span className="inline-block h-[1.05em] w-[.55em] translate-y-[2px] animate-[blink_1s_steps(1)_infinite] bg-accent align-baseline motion-reduce:animate-none" />
            </div>
          </div>

          <div className="hud-label flex justify-between gap-3 border-t border-line px-3 py-2 !text-[9.5px] text-faint">
            <span className="max-sm:hidden">← → or 1-5 switch · Esc close</span>
            <span className="sm:hidden">Tap outside to close</span>
            <span className="text-good">● 0 bytes sent</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const TEASER: Line[] = [
  { k: "uploads", v: "0", tone: "ok" },
  { k: "server", v: "none", tone: "ok" },
  { k: "runtime", v: "this tab", tone: "accent" },
];

/** Clickable terminal on the landing page; opens the full privacy report. */
export function PrivacyTerminal({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const shown = useReveal(TEASER.length + 1, "teaser", 380);

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Open privacy report: your data never leaves this device"
        className={cx("group block cursor-pointer pt-[19px] text-left focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent", className)}
      >
        <span className="relative block border border-white/20 glass transition duration-200 group-hover:-translate-y-0.5 group-hover:border-white/50 group-hover:shadow-[0_0_0_1px_rgba(255,255,255,.06),0_14px_40px_rgba(0,0,0,.6)]">
          <span className="hud-tab hud-label absolute -top-[19px] -left-px flex h-[19px] items-center gap-1.5 bg-[color-mix(in_srgb,var(--fg)_14%,transparent)] pr-6 pl-2 !text-[10px] text-fg transition group-hover:bg-[color-mix(in_srgb,var(--fg)_22%,transparent)]">
            <span className="text-accent">⌐</span>
            Privacy: local_only
            <i className="ml-1 size-1.5 animate-pulse bg-good motion-reduce:animate-none" />
          </span>
          <span className="block px-2.5 pt-2 pb-1.5 font-mono text-[10.5px] leading-[1.7]">
            <span className="block text-muted">
              <span className="text-good">$</span> privacy --status
            </span>
            {TEASER.slice(0, Math.max(0, shown - 1)).map((l) => (
              <span key={l.k} className="flex justify-between gap-2 animate-[fadeIn_.25s_ease-out]">
                <span className="text-faint">{l.k} ··········</span>
                <span className={TONE[l.tone ?? "fg"]}>{l.v}</span>
              </span>
            ))}
            <span className="mt-0.5 block text-fg">
              <span className="text-accent">›</span> <span className="group-hover:hidden">inspect privacy</span>
              <span className="hidden group-hover:inline">open full report ↵</span>
              <span className="ml-0.5 inline-block h-[1em] w-[.5em] translate-y-[2px] animate-[blink_1s_steps(1)_infinite] bg-fg motion-reduce:animate-none" />
            </span>
          </span>
          <span className="hud-label flex items-center justify-between border-t border-white/15 px-2 py-1.5 !text-[9.5px] text-faint transition group-hover:bg-white/[.06] group-hover:text-fg">
            <span>Interactive</span>
            <span>
              Click to expand <span className="inline-block transition group-hover:translate-x-0.5">↗</span>
            </span>
          </span>
        </span>
      </button>
      {open && createPortal(<Report onClose={close} />, document.body)}
    </>
  );
}

/** Small chip version for narrow screens; opens the same report. */
export function PrivacyChip({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);
  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cx("hud-label flex items-center gap-2 border border-white/25 bg-[#0b0c0e]/85 px-2.5 py-1.5 !text-[10px] text-white/85 transition hover:border-white/60 hover:text-white focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent", className)}
      >
        <span className="text-good">$</span> privacy: local_only
        <span className="inline-block h-[1em] w-[.5em] animate-[blink_1s_steps(1)_infinite] bg-accent motion-reduce:animate-none" />
      </button>
      {open && createPortal(<Report onClose={close} />, document.body)}
    </>
  );
}
