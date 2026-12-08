"use client";

import { useEffect, useRef } from "react";

/**
 * Esfera de pontos que ondula e gira devagar (referência "círculo de partículas"), nas cores Tutory.
 * Sem pulsação: só ondas leves na superfície, para ficar ao fundo, sem competir com o número.
 */
export function DotSphere({ className, density = 1000 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // pontos distribuídos na esfera (espiral de Fibonacci)
    const N = density;
    const base = new Float32Array(N * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      base[i * 3] = Math.cos(th) * r;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = Math.sin(th) * r;
    }
    const pal = [
      [0, 64, 200],
      [59, 123, 245],
      [127, 168, 255],
      [208, 221, 239],
    ];
    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0,
      t = 0,
      last = performance.now();
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.width = Math.max(1, Math.round(r.width * dpr));
      H = canvas.height = Math.max(1, Math.round(r.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // desempenho: desenha no máximo 40 vezes por segundo e só quando visível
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
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, W, H);
      const S = Math.min(W, H) * 0.42;
      const cx = W / 2,
        cy = H / 2;
      const ca = Math.cos(t * 0.12),
        sa = Math.sin(t * 0.12);
      const tilt = 0.35,
        ct = Math.cos(tilt),
        st = Math.sin(tilt);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < N; i++) {
        let x = base[i * 3],
          y = base[i * 3 + 1],
          z = base[i * 3 + 2];
        // ondas na superfície
        const k = 1 + 0.07 * Math.sin(3 * y + t * 0.45) * Math.cos(2 * x - t * 0.32) + 0.035 * Math.sin(4 * z + t * 0.55);
        x *= k;
        y *= k;
        z *= k;
        const x1 = x * ca + z * sa;
        const z1 = -x * sa + z * ca;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        const f = 3 / (3 + z2);
        const px = cx + x1 * S * f,
          py = cy - y2 * S * f;
        const near = 0.5 - z2 / 2.6; // 0 (fundo) .. 1 (frente)
        const m = Math.max(0, Math.min(2.999, (y2 * 0.9 + 1) * 1.5 + Math.sin(x1 * 3 + t * 0.3) * 0.3));
        const j = Math.floor(m),
          u = m - j;
        const c0 = pal[j],
          c1 = pal[j + 1];
        const r = c0[0] + (c1[0] - c0[0]) * u,
          g = c0[1] + (c1[1] - c0[1]) * u,
          b = c0[2] + (c1[2] - c0[2]) * u;
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${(0.2 + near * 0.6).toFixed(3)})`;
        const rad = (0.7 + near * 1.5) * dpr * (Math.min(W, H) / 520);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.4, rad), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [density]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
