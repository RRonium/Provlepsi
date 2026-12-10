"use client";
import { useEffect, useState } from "react";
import { cx } from "./ui";

/** Decorative barcode strip. */
export function Barcode({ className }: { className?: string }) {
  return (
    <svg
      width="58"
      height="14"
      viewBox="0 0 58 14"
      className={cx("fill-current", className)}
      aria-hidden
    >
      {Array.from({ length: 22 }, (_, i) => (
        <rect
          key={i}
          x={i * 2.6}
          y={0}
          width={[1, 1, 2, 1, 3][(i * 7) % 5] * 0.8}
          height={14}
        />
      ))}
    </svg>
  );
}

/** Pixel-font session clock, mm ss since the page opened. */
export function Timecode({ className }: { className?: string }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      className={cx(
        "tabular font-pixel leading-none tracking-[0.04em]",
        className,
      )}
      aria-label="Session time"
    >
      {String(Math.floor(sec / 60) % 100).padStart(2, "0")}{" "}
      {String(sec % 60).padStart(2, "0")}
    </span>
  );
}

/** Tick-marked gauge ring used at the edges of the landing hero. */
export function Gauge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle
        cx="100"
        cy="100"
        r="96"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".25"
        strokeDasharray="1 5"
      />
      <circle
        cx="100"
        cy="100"
        r="80"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".12"
      />
      {Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const l = i % 6 ? 4 : 10;
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 86}
            y1={100 + Math.sin(a) * 86}
            x2={100 + Math.cos(a) * (86 - l)}
            y2={100 + Math.sin(a) * (86 - l)}
            stroke="currentColor"
            strokeOpacity={i % 6 ? 0.2 : 0.5}
          />
        );
      })}
    </svg>
  );
}

/** Panel with a tabbed HUD label, like a file folder on a console. */
export function TabPanel({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cx("pt-[19px]", className)}>
      <div className="relative border border-line glass">
        <div className="hud-tab hud-label absolute -top-[19px] -left-px flex h-[19px] items-center gap-1.5 bg-[color-mix(in_srgb,var(--fg)_10%,transparent)] pr-6 pl-2 !text-[10px] text-muted">
          <span>⌐</span>
          {label}
        </div>
        {children}
      </div>
    </div>
  );
}
