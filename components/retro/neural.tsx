"use client";

import { useEffect, useRef } from "react";

/**
 * Rede neural de fundo — só um detalhe.
 * Poucos neurônios em profundidade, sinapses muito tênues e um pulso de luz ocasional.
 * Na troca de tela a rede desliza levemente (parallax), sem efeitos sobre o conteúdo.
 */
type Node = { x: number; y: number; z: number; vx: number; vy: number };

export function NeuralField({ dir, stepKey }: { dir: number; stepKey: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shiftBy = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0,
      last = performance.now(),
      shift = 0,
      shiftTarget = 0;
    let nodes: Node[] = [];
    const pulses: { a: number; b: number; t: number }[] = [];

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.width = Math.round(r.width * dpr);
      H = canvas.height = Math.round(r.height * dpr);
      const count = Math.round(Math.min(60, Math.max(28, (W * H) / (dpr * dpr) / 26000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        z: 0.3 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
      }));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    shiftBy.current = (d) => {
      shiftTarget += -d * Math.min(W, H) * 0.05;
    };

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
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      shift += (shiftTarget - shift) * (1 - Math.pow(0.08, dt));
      ctx.clearRect(0, 0, W, H);
      const link = Math.min(W, H) * 0.16;

      for (const n of nodes) {
        n.x += n.vx * dt * 60 * dpr;
        n.y += n.vy * dt * 60 * dpr;
        const px = n.x + shift * n.z;
        if (px < -40) n.x += W + 80;
        if (px > W + 40) n.x -= W + 80;
        if (n.y < -40) n.y = H + 40;
        if (n.y > H + 40) n.y = -40;
      }
      ctx.lineWidth = dpr * 0.6;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x + shift * a.z;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x + shift * b.z;
          const dx = ax - bx,
            dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > link * link) continue;
          const al = (1 - Math.sqrt(d2) / link) * 0.08 * Math.min(a.z, b.z);
          ctx.strokeStyle = `rgba(127,168,255,${al.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(ax, a.y);
          ctx.lineTo(bx, b.y);
          ctx.stroke();
          if (!reduce && pulses.length < 3 && Math.random() < 0.00015) pulses.push({ a: i, b: j, t: 0 });
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(208,221,239,${(0.12 + 0.22 * n.z).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x + shift * n.z, n.y, (0.5 + n.z) * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt * 0.6;
        const a = nodes[p.a],
          b = nodes[p.b];
        if (!a || !b || p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const x = a.x + shift * a.z + (b.x + shift * b.z - (a.x + shift * a.z)) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 4 * dpr);
        g.addColorStop(0, "rgba(208,221,239,.5)");
        g.addColorStop(1, "rgba(59,123,245,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 4 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduce) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // parallax leve a cada troca de tela
  useEffect(() => {
    shiftBy.current(dir);
  }, [stepKey, dir]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
