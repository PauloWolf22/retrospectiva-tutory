"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

import { useCountUp, useTickText } from "@/lib/use-count-up";
import { cn, fmt } from "@/lib/utils";

/* ───────── Número 3D extrudado, contando e balançando em 3D ───────── */
const DEPTH = ["rgb(157 187 255 / .85)", "rgb(110 155 250 / .8)", "rgb(80 130 245 / .75)", "rgb(59 123 245 / .7)", "rgb(40 100 225 / .65)", "rgb(25 80 200 / .6)", "rgb(15 64 180 / .55)", "rgb(10 50 150 / .5)", "rgb(8 36 110 / .45)", "rgb(6 24 80 / .45)"];
const DEPTH_GOLD = ["#c9a96e", "#b8965a", "#a5834a", "#92713d", "#7f6031", "#6c5027", "#5a411e", "#483316", "#37260f", "#271a09"];

export function Num3D({
  value,
  prefix = "",
  suffix = "",
  format = fmt,
  className,
  gold = false,
  count = true,
  text: fixedText,
}: {
  value: number;
  /** texto fixo (ex.: "6h12"); quando presente, não conta */
  text?: string;
  prefix?: string;
  suffix?: string;
  format?: (n: number) => string;
  className?: string;
  gold?: boolean;
  count?: boolean;
}) {
  const v = useCountUp(value);
  const ticked = useTickText(fixedText ?? "");
  const text = fixedText !== undefined ? (count ? ticked : fixedText) : `${prefix}${format(count ? v : value)}${suffix}`;
  const label = fixedText ?? `${prefix}${format(value)}${suffix}`;
  const depth = gold ? DEPTH_GOLD : DEPTH;
  return (
    <span className={cn("num3d", className)} role="text" aria-label={label}>
      <span className="num3d-body">
        {depth.map((c, i) => (
          <span key={i} aria-hidden className="num3d-layer" style={{ color: c, transform: `translateZ(${-(i + 1) * 0.014}em)` }}>
            {text}
          </span>
        ))}
        <span aria-hidden className={cn("num3d-face", gold ? "text-grad-gold" : "text-chrome")}>{text}</span>
      </span>
    </span>
  );
}

/* ───────── Número contando (plano, para cards claros) ───────── */
export function CountText({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const v = useCountUp(value);
  return <span className={cn("font-extrabold tabular-nums tracking-[-0.05em]", className)}>{fmt(v)}{suffix}</span>;
}

/* ───────── Entrada em cascata ───────── */
export function Rise({ children, delay = 0, className, style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("rise", className)} style={{ ...style, ["--d" as string]: `${delay}s` }}>
      {children}
    </div>
  );
}

/* ───────── Inclinação 3D que segue o ponteiro (desktop) ───────── */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    const el = ref.current!;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <div className="[perspective:1200px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={cn("transition-transform duration-300 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d]", className)}
      >
        {children}
      </div>
    </div>
  );
}

/* ───────── Anel de progresso ───────── */
export function Ring({
  pct,
  size = 720,
  stroke = 40,
  track = "rgb(255 255 255 / .08)",
  id,
  className,
  gold = false,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  track?: string;
  id: string;
  className?: string;
  gold?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const len = c * pct;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn("size-full overflow-visible", className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={gold ? "#F2DDAE" : "#B9CEFF"} />
          <stop offset=".5" stopColor={gold ? "#C9A96E" : "#3B7BF5"} />
          <stop offset="1" stopColor={gold ? "#7f6031" : "#0040C8"} />
        </linearGradient>
        <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={stroke * 0.35} />
        </filter>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        <circle
          className="ring-draw"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${len} ${c}`}
          filter={`url(#${id}-glow)`}
          opacity={0.6}
          style={{ ["--len" as string]: len }}
        />
        <circle
          className="ring-draw"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${len} ${c}`}
          style={{ ["--len" as string]: len }}
        />
      </g>
    </svg>
  );
}

/* ───────── Objeto 3D (render do Blender em loop) ─────────
   WebP animado com fundo transparente: funciona igual em todos os navegadores
   e não mostra fundo preto durante as transições. */
export type Asset3D = "owl" | "medal";
export function Glass3D({ asset = "owl", className }: { asset?: Asset3D; className?: string }) {
  const src = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/3d/${asset}.webp`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" aria-hidden draggable={false} className={cn("hero-3d pointer-events-none aspect-square max-w-none select-none", className)} />;
}

