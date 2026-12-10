"use client";
import { useEffect, useRef } from "react";

/** The Prόvlepsi mark: a rising series (solid) that turns into a forecast (ember). Coordinates are in a 32-unit box. */
export const LOGO_SOLID: [number, number][] = [
  [6, 21.5],
  [11, 16],
  [15, 19.5],
  [20, 12.5],
];
export const LOGO_FORECAST: [number, number][] = [
  [20, 12.5],
  [26, 8],
];

/** Small static version of the mark for headers and icons. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="4 6 24 18" className={className} aria-hidden>
      <g className="fill-fg">
        {LOGO_SOLID.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1.9} />
        ))}
        <circle cx={8.5} cy={18.75} r={1.3} />
        <circle cx={13} cy={17.75} r={1.3} />
        <circle cx={17.5} cy={16} r={1.3} />
      </g>
      <g className="fill-accent">
        <circle cx={23} cy={10.25} r={1.3} />
        <circle cx={26} cy={8} r={1.3} />
      </g>
    </svg>
  );
}

type Dot = { u: number; v: number; f: number; x: number; y: number; vx: number; vy: number; sx: number; sy: number; d: number };
type Speck = { t: number; u: number; v: number; r: number };

/**
 * Chrome dot buttons that start as a scattered series, snap onto the logo's trend line,
 * then light the forecast tail. Dots push away from the cursor; a click scatters and refits.
 */
export function DotLogo({ onPhase, className }: { onPhase?: (phase: 0 | 1 | 2, model: string) => void; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const phaseCb = useRef(onPhase);
  useEffect(() => {
    phaseCb.current = onPhase;
  }, [onPhase]);

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !host || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const MODELS = ["Ridge · α=1.0", "Lasso · α=0.1", "Linear regression", "Random forest · 200 trees", "ARIMA(2,1,1)", "LSTM · 2×64"];
    let mi = 0;
    let W = 0,
      H = 0,
      DPR = 1,
      S = 1,
      OX = 0,
      OY = 0,
      mx = -1e4,
      my = -1e4,
      lx = 0.5,
      ly = 0.2,
      inside = false,
      t0 = performance.now(),
      lastPhase = -1,
      raf = 0;

    const pts: Omit<Dot, "x" | "y" | "vx" | "vy" | "sx" | "sy" | "d">[] = [];
    for (let s = 0; s < LOGO_SOLID.length - 1; s++) {
      const [a, b] = [LOGO_SOLID[s], LOGO_SOLID[s + 1]];
      const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.85));
      for (let i = s ? 1 : 0; i <= n; i++) pts.push({ u: a[0] + ((b[0] - a[0]) * i) / n, v: a[1] + ((b[1] - a[1]) * i) / n, f: 0 });
    }
    {
      const [a, b] = LOGO_FORECAST;
      for (let i = 1; i <= 3; i++) pts.push({ u: a[0] + ((b[0] - a[0]) * i) / 3, v: a[1] + ((b[1] - a[1]) * i) / 3, f: i });
    }
    const D: Dot[] = pts.map((p) => ({ ...p, x: 0, y: 0, vx: 0, vy: 0, sx: 0, sy: 0, d: 0 }));
    const specks: Speck[] = Array.from({ length: 46 }, () => ({ t: Math.random(), u: 0, v: 0, r: 0 }));

    const scatter = () => {
      t0 = performance.now();
      lastPhase = -1;
      D.forEach((d, i) => {
        d.sx = 6 + Math.random() * 20;
        d.sy = 6 + Math.random() * 18;
        d.d = i * 55 + Math.random() * 120;
      });
      specks.forEach((n) => {
        n.u = 4 + Math.random() * 24;
        n.v = 6 + Math.random() * 18;
        n.r = 0.25 + Math.random() * 0.35;
      });
    };
    scatter();

    const resize = () => {
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = host.clientWidth;
      H = host.clientHeight;
      cv.width = W * DPR;
      cv.height = H * DPR;
      S = Math.min((W * 0.66) / 20, (H * 0.5) / 13.5);
      OX = W / 2 - 16 * S;
      OY = H * 0.47 - 14.75 * S;
      if (!D[0].x) D.forEach((d) => ((d.x = OX + d.sx * S), (d.y = OY + d.sy * S)));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 4));

    const chrome = (x: number, y: number, r: number, glow: number, hl: number) => {
      const ang = Math.atan2(ly * H - y, lx * W - x),
        cx = Math.cos(ang),
        cy = Math.sin(ang);
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.filter = `blur(${Math.max(1, r * 0.25) | 0}px)`;
      ctx.beginPath();
      ctx.ellipse(x - cx * r * 0.18, y + r * 0.22, r * 1.04, r, 0, 0, 7);
      ctx.fill();
      ctx.filter = "none";
      let g = ctx.createLinearGradient(x + cx * r, y + cy * r, x - cx * r, y - cy * r);
      g.addColorStop(0, "#f6f8fa");
      g.addColorStop(0.35, "#a7acb3");
      g.addColorStop(0.7, "#3d4046");
      g.addColorStop(1, "#8b9097");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#141518";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.84, 0, 7);
      ctx.fill();
      g = ctx.createRadialGradient(x + cx * r * 0.35, y + cy * r * 0.35, r * 0.05, x, y, r * 0.8);
      g.addColorStop(0, `rgb(${(200 + 40 * hl) | 0},${(204 + 40 * hl) | 0},${(210 + 40 * hl) | 0})`);
      g.addColorStop(0.55, "#70757c");
      g.addColorStop(1, "#26282c");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.78, 0, 7);
      ctx.fill();
      if (glow > 0) {
        ctx.globalCompositeOperation = "lighter";
        g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
        g.addColorStop(0, `rgba(255,140,80,${0.85 * glow})`);
        g.addColorStop(0.3, `rgba(255,110,60,${0.35 * glow})`);
        g.addColorStop(1, "rgba(255,90,40,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.4, 0, 7);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.lineWidth = Math.max(1, r * 0.07);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.93, ang - 0.7, ang + 0.7);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath();
      ctx.arc(x + cx * r * 0.42, y + cy * r * 0.42, r * 0.09, 0, 7);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now: number) => {
      const t = reduce ? 1e5 : now - t0;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (inside) {
        lx += (mx / W - lx) * 0.08;
        ly += (my / H - ly) * 0.08;
      } else {
        lx += (0.5 + Math.cos(now / 3000) * 0.35 - lx) * 0.03;
        ly += (0.15 + Math.sin(now / 3700) * 0.1 - ly) * 0.03;
      }
      const fitStart = 1300;
      const phase = t < fitStart ? 0 : t < fitStart + 1900 ? 1 : 2;
      if (phase !== lastPhase) {
        lastPhase = phase;
        phaseCb.current?.(phase as 0 | 1 | 2, MODELS[mi]);
      }
      const r = S * 0.78;
      const k = ease((t - fitStart) / 2400);
      specks.forEach((n) => {
        const tx = 4 + n.t * 16,
          ty = 21.5 - n.t * 9;
        const u = n.u + (tx - n.u) * k * 0.55,
          v = n.v + (ty - n.v) * k * 0.55;
        ctx.fillStyle = `rgba(190,195,202,${0.5 - 0.25 * k})`;
        ctx.beginPath();
        ctx.arc(OX + u * S, OY + v * S, S * n.r * 0.5, 0, 7);
        ctx.fill();
      });
      const order = D.map((_, i) => i).sort((a, b) => D[a].y - D[b].y);
      for (const i of order) {
        const d = D[i];
        const e = d.f ? ease((t - fitStart - 1700 - d.f * 260) / 700) : ease((t - fitStart - d.d) / 1100);
        let tx = OX + (d.sx + (d.u - d.sx) * e) * S,
          ty = OY + (d.sy + (d.v - d.sy) * e) * S;
        if (!reduce) {
          tx += Math.sin(now / 900 + i) * S * 0.05;
          ty += Math.cos(now / 1100 + i * 1.3) * S * 0.05;
        }
        const dx = d.x - mx,
          dy = d.y - my,
          dist = Math.hypot(dx, dy) || 1,
          R = S * 5;
        if (dist < R && inside) {
          const f = (1 - dist / R) ** 2 * S * 0.9;
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        d.vx = (d.vx + (tx - d.x) * 0.09) * 0.74;
        d.vy = (d.vy + (ty - d.y) * 0.09) * 0.74;
        d.x += d.vx;
        d.y += d.vy;
        let sc = 1,
          glow = 0;
        if (d.f) {
          sc = 0.72 * e;
          const ph = ((now / 1000) * 1.1 - d.f * 0.28) % 1.6;
          glow = e * (0.35 + 0.65 * Math.max(0, 1 - Math.abs(ph - 0.4) * 3));
        }
        const hl = inside ? Math.max(0, 1 - dist / (S * 8)) : 0;
        if (sc > 0.02) chrome(d.x, d.y, r * sc, glow, hl);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const move = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      mx = e.clientX - b.left;
      my = e.clientY - b.top;
      inside = true;
    };
    const leave = () => {
      inside = false;
      mx = my = -1e4;
    };
    const click = () => {
      mi = (mi + 1) % MODELS.length;
      scatter();
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    cv.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cv.removeEventListener("click", click);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-label="Prόvlepsi logo made of chrome dots. Click to refit." />;
}
