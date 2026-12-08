"use client";

import { useEffect, useRef } from "react";

/**
 * Cérebro neural em 3D (canvas): nuvem de neurônios no formato de um cérebro
 * (dois hemisférios com giros + cerebelo), ligada por sinapses, girando devagar.
 * Pulsos de luz percorrem as conexões. No desktop, o mouse inclina o cérebro.
 */
type P = { x: number; y: number; z: number };

function buildBrain(n: number) {
  const pts: P[] = [];
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  while (pts.length < n) {
    // ponto aleatório numa esfera
    const u = rnd() * 2 - 1;
    const t = rnd() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    let x = r * Math.cos(t),
      y = u,
      z = r * Math.sin(t);
    const part = rnd();
    if (part < 0.86) {
      // hemisférios: elipsoides lado a lado com sulco central e giros
      const side = x >= 0 ? 1 : -1;
      const gyri = 1 + 0.07 * Math.sin(8 * y + 3 * z) * Math.sin(7 * z - 2 * x);
      x = side * 0.06 + x * 0.62 * gyri;
      y = y * 0.58 * gyri;
      z = z * 0.86 * gyri;
      if (y < -0.25) y = -0.25 + (y + 0.25) * 0.45; // base achatada
    } else {
      // cerebelo
      x = x * 0.38;
      y = -0.32 + y * 0.18;
      z = -0.52 + z * 0.24;
    }
    pts.push({ x, y, z });
  }
  // ligações: 2 vizinhos mais próximos
  const edges: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const d = pts
      .map((p, j) => [j, (p.x - pts[i].x) ** 2 + (p.y - pts[i].y) ** 2 + (p.z - pts[i].z) ** 2] as const)
      .filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1]);
    for (let k = 0; k < 2; k++) if (d[k][0] > i) edges.push([i, d[k][0]]);
  }
  return { pts, edges };
}

/** `scale`: tamanho do cérebro dentro do quadro (menor = folga para girar sem cortar nas bordas) */
export function NeuralBrain({ className, scale = 0.56 }: { className?: string; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { pts, edges } = buildBrain(420);
    const pulses: { e: number; t: number; v: number }[] = [];
    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0,
      ang = 0,
      tiltX = -0.25,
      tx = -0.25,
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
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      tx = -0.25 + ((e.clientY - r.top) / r.height - 0.5) * 0.6;
    };
    canvas.addEventListener("pointermove", onMove);

    const proj = new Float32Array(pts.length * 3);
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
      ang += dt * 0.45;
      tiltX += (tx - tiltX) * 0.06;
      const ca = Math.cos(ang),
        sa = Math.sin(ang),
        ct = Math.cos(tiltX),
        st = Math.sin(tiltX);
      const S = Math.min(W, H) * scale;
      const cx = W / 2,
        cy = H / 2;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // gira em Y, inclina em X
        const x1 = p.x * ca + p.z * sa;
        const z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * ct - z1 * st;
        const z2 = p.y * st + z1 * ct;
        const f = 2.6 / (2.6 + z2);
        proj[i * 3] = cx + x1 * S * f;
        proj[i * 3 + 1] = cy - y2 * S * f;
        proj[i * 3 + 2] = z2;
      }
      ctx.clearRect(0, 0, W, H);
      // halo
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * 1.05);
      halo.addColorStop(0, "rgba(59,123,245,0.28)");
      halo.addColorStop(1, "rgba(59,123,245,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = dpr * 0.9;
      for (const [a, b] of edges) {
        const za = proj[a * 3 + 2],
          zb = proj[b * 3 + 2];
        const depth = 0.5 - (za + zb) / 4; // perto = mais claro
        ctx.strokeStyle = `rgba(127,168,255,${(0.08 + depth * 0.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(proj[a * 3], proj[a * 3 + 1]);
        ctx.lineTo(proj[b * 3], proj[b * 3 + 1]);
        ctx.stroke();
      }
      for (let i = 0; i < pts.length; i++) {
        const z = proj[i * 3 + 2];
        const near = 0.5 - z / 2;
        const r = (0.6 + near * 1.6) * dpr;
        ctx.fillStyle = near > 0.55 ? `rgba(230,238,255,${0.5 + near * 0.5})` : `rgba(127,168,255,${0.25 + near * 0.6})`;
        ctx.beginPath();
        ctx.arc(proj[i * 3], proj[i * 3 + 1], r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce && Math.random() < 0.5) pulses.push({ e: (Math.random() * edges.length) | 0, t: 0, v: 1.2 + Math.random() * 1.5 });
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt * p.v;
        if (p.t > 1) {
          pulses.splice(i, 1);
          continue;
        }
        const [a, b] = edges[p.e];
        const x = proj[a * 3] + (proj[b * 3] - proj[a * 3]) * p.t;
        const y = proj[a * 3 + 1] + (proj[b * 3 + 1] - proj[a * 3 + 1]) * p.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 6 * dpr);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(1, "rgba(59,123,245,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 6 * dpr, 0, Math.PI * 2);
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
      canvas.removeEventListener("pointermove", onMove);
    };
  }, [scale]);
  return <canvas ref={ref} aria-label="Cérebro neural em 3D" role="img" className={className} />;
}
