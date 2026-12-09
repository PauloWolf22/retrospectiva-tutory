"use client";

import { useEffect, useRef } from "react";

/**
 * Picos de luz (referência "AI market" do modelo Deck): camadas de cordilheira translúcidas,
 * com crista brilhante. Movimento lento de respiração; nada pulsa.
 * `peak` (0..1) coloca o pico dominante; `labels` marca pontos na crista da frente.
 */
export function RidgePeaks({
  className,
  peak = 0.62,
  layers = 4,
  intensity = 1,
  markers = 0,
  amp = 1,
  spread = 1,
  pulses = 0,
  wave = 0,
}: {
  className?: string;
  peak?: number;
  layers?: number;
  intensity?: number;
  markers?: number;
  /** altura dos picos (1 = cheio) */
  amp?: number;
  /** largura dos picos (1 = padrão; maior = mais suave) */
  spread?: number;
  /** quantidade de pulsos de luz correndo pela crista da frente */
  pulses?: number;
  /** ondulação suave das linhas (0 = parada, 1 = leve) */
  wave?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0;
    const t0 = performance.now();
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      W = canvas.width = Math.max(1, Math.round(r.width * dpr));
      H = canvas.height = Math.max(1, Math.round(r.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // picos por camada (posição, altura, largura) — fixos, determinísticos
    const L = Array.from({ length: layers }, (_, j) => {
      const front = j === layers - 1;
      const n = front ? 5 : 3 + (j % 2);
      return Array.from({ length: n }, (_, i) => {
        const s = Math.sin((j + 1) * 12.9898 + i * 78.233) * 43758.5453;
        const rnd = s - Math.floor(s);
        const x = front ? [0.14, 0.3, 0.44, 0.52, peak][i] : (i + 0.5 + (rnd - 0.5) * 0.6) / n;
        const h = front ? [0.16, 0.24, 0.2, 0.3, 0.92][i] : 0.18 + rnd * 0.32 - j * 0.02;
        const w = front ? (i === 4 ? 0.055 : 0.04 + rnd * 0.02) : 0.07 + rnd * 0.06;
        return { x, h: h * amp, w: w * spread, ph: rnd * 6.28 };
      });
    });
    const palette = [
      ["rgba(59,123,245,", "rgba(127,168,255,"],
      ["rgba(123,60,255,", "rgba(178,140,255,"],
      ["rgba(214,92,255,", "rgba(255,143,216,"],
      ["rgba(178,140,255,", "rgba(255,240,252,"],
    ];

    // desempenho: desenha no máximo 30 vezes por segundo e só quando visível
    let lastDraw = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const frame = (now: number) => {
      if (!visible || document.hidden || now - lastDraw < 31) {
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDraw = now;
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      const base = H * 0.96;
      ctx.globalCompositeOperation = "lighter";
      for (let j = 0; j < layers; j++) {
        const pk = L[j];
        const c = palette[Math.min(palette.length - 1, j + (4 - layers))];
        const depth = (j + 1) / layers;
        const off = (layers - 1 - j) * H * 0.035;
        const yAt = (x: number) => {
          let y = 0;
          for (const p of pk) {
            const breathe = 1 + 0.04 * Math.sin(t * 0.5 + p.ph);
            y += p.h * breathe * Math.exp(-Math.pow((x - p.x) / p.w, 2));
          }
          const ond = wave ? wave * H * 0.022 * (Math.sin(x * 7 + t * 0.8 + j * 1.3) + 0.5 * Math.sin(x * 13 - t * 0.55 + j)) : 0;
          return base - off - Math.min(1, y) * H * 0.86 + ond;
        };
        // preenchimento
        ctx.beginPath();
        ctx.moveTo(0, base);
        for (let i = 0; i <= 96; i++) {
          const x = i / 96;
          ctx.lineTo(x * W, yAt(x));
        }
        ctx.lineTo(W, base);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, H * 0.1, 0, base);
        g.addColorStop(0, `${c[1]}${(0.55 * intensity * depth).toFixed(3)})`);
        g.addColorStop(0.6, `${c[0]}${(0.22 * intensity * depth).toFixed(3)})`);
        g.addColorStop(1, `${c[0]}0)`);
        ctx.fillStyle = g;
        ctx.fill();
        // crista
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const x = i / 96;
          if (i) ctx.lineTo(x * W, yAt(x));
          else ctx.moveTo(0, yAt(0));
        }
        // brilho barato: traço largo e transparente + traço fino por cima (sem shadowBlur)
        ctx.strokeStyle = `${c[1]}${(0.18 * intensity * depth).toFixed(3)})`;
        ctx.lineWidth = (j === layers - 1 ? 9 : 5) * dpr;
        ctx.stroke();
        ctx.strokeStyle = `${c[1]}${(0.9 * intensity * depth).toFixed(3)})`;
        ctx.lineWidth = (j === layers - 1 ? 2.2 : 1.2) * dpr;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      // marcadores na crista da frente
      const front = L[layers - 1];
      for (let m = 0; m < Math.min(markers, front.length); m++) {
        const p = front[front.length - 1 - m];
        let y = 0;
        for (const q of front) y += q.h * (1 + 0.04 * Math.sin(t * 0.5 + q.ph)) * Math.exp(-Math.pow((p.x - q.x) / q.w, 2));
        const jf = layers - 1;
        const ondM = wave ? wave * H * 0.022 * (Math.sin(p.x * 7 + t * 0.8 + jf * 1.3) + 0.5 * Math.sin(p.x * 13 - t * 0.55 + jf)) : 0;
        const py = base - Math.min(1, y) * H * 0.86 + ondM;
        ctx.beginPath();
        ctx.arc(p.x * W, py, 5 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(127,168,255,0.35)";
        ctx.beginPath();
        ctx.arc(p.x * W, py, 11 * dpr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#E6EEFF";
        ctx.beginPath();
        ctx.arc(p.x * W, py, 5 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      // pulsos de luz viajando pela crista
      if (pulses > 0) {
        const fr = L[layers - 1];
        for (let k = 0; k < pulses; k++) {
          const px = ((t * 0.12 + k / pulses) % 1) * 1.1 - 0.05;
          let y = 0;
          for (const q of fr) y += q.h * (1 + 0.04 * Math.sin(t * 0.5 + q.ph)) * Math.exp(-Math.pow((px - q.x) / q.w, 2));
          const py = base - Math.min(1, y) * H * 0.86;
          const g = ctx.createRadialGradient(px * W, py, 0, px * W, py, 18 * dpr);
          g.addColorStop(0, "rgba(255,255,255,0.95)");
          g.addColorStop(0.3, "rgba(201,184,255,0.6)");
          g.addColorStop(1, "rgba(201,184,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px * W, py, 18 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [peak, layers, intensity, markers, amp, spread, pulses, wave]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
