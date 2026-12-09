"use client";

import { useEffect, useMemo, useRef } from "react";

import type { Model } from "@/lib/model";
import { cn } from "@/lib/utils";

import { RidgePeaks } from "./ridge";

const ASSET = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/3d/${name}`;

/* ───────── Granulado de filme (todos os modelos) ─────────
   Ruído fino que "ferve" em passos, de baixo a moderado. Fica acima de tudo, sem capturar toque. */
export function FilmGrain({ model }: { model: Model }) {
  return <div aria-hidden className={cn("film-grain pointer-events-none absolute inset-[-50%] z-30", `film-grain-${model}`)} />;
}

/* Anima uma camada de fundo a cada troca de tela (parallax por profundidade). */
function useStepMotion(step: number, frames: (zig: number) => Keyframe[], duration: number) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zig = step % 2 ? 1 : -1;
    ref.current?.animate(frames(zig), { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  return ref;
}

/* ───────── Modelo 2 · Deck ─────────
   Fundo índigo profundo, dois focos de luz (azul Tutory e um violeta contido), grade editorial
   de 12 colunas quase invisível e uma cordilheira de luz baixa que desliza a cada página. */
export function DeckBackdrop({ step, dir }: { step: number; dir: number }) {
  const glow = useStepMotion(step, () => [{ transform: `translate3d(${dir * 6}%,0,0)` }, { transform: "none" }], 1300);
  const ridge = useStepMotion(step, () => [{ transform: `translate3d(${dir * 14}%,0,0)`, opacity: 0.4 }, { transform: "none", opacity: 1 }], 1200);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0d0524]">
      <div ref={glow} className="absolute inset-0">
        <div className="deck-glow-a absolute left-[-30%] top-[-30%] size-[100cqmax] rounded-full bg-[radial-gradient(closest-side,rgb(123_60_255/0.75),rgb(123_60_255/0.2)_55%,transparent)]" />
        <div className="deck-glow-b absolute bottom-[-40%] right-[-30%] size-[105cqmax] rounded-full bg-[radial-gradient(closest-side,rgb(214_92_255/0.5),rgb(59_123_245/0.25)_55%,transparent)]" />
        <div className="deck-glow-a absolute left-[30%] top-[35%] size-[50cqmax] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.35),transparent)]" />
      </div>
      {/* grade editorial */}
      <div className="deck-grid absolute inset-0" />
      {/* cordilheira de luz no rodapé */}
      <div ref={ridge} className="absolute inset-x-[-10%] bottom-0 h-[24%] opacity-70">
        <RidgePeaks className="size-full" peak={0.78 - (step % 4) * 0.12} layers={3} intensity={0.55} amp={0.5} spread={2.6} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[linear-gradient(transparent,#0d0524)]" />
    </div>
  );
}

/* Ondas lineares (fundo do modelo 3): linhas que atravessam a tela toda, com período de 1000
   para o laço sem emenda (o grupo desliza 1000 unidades em X). */
function waves(n: number) {
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const y0 = -60 + k * (1120 / n);
    const amp = 26 + 18 * Math.sin(k * 0.7);
    const ph = k * 0.35;
    let d = "";
    for (let x = 0; x <= 2000; x += 20) {
      const t = (x / 1000) * Math.PI * 2;
      const y = y0 + amp * Math.sin(t + ph) + amp * 0.45 * Math.sin(2 * t - ph * 1.3);
      d += `${x ? "L" : "M"}${x},${y.toFixed(1)}`;
    }
    out.push(d);
  }
  return out;
}

/* ───────── Modelo 3 · Pôster ─────────
   Preto profundo, fluido de luz azul que se move devagar, curvas de nível e peças de cromo líquido.
   Cada camada reage à câmera em zigue-zague com profundidade própria. */
export function PosterBackdrop({ step, dir }: { step: number; dir: number }) {
  const lns = useMemo(() => waves(18), []);
  const fluid = useStepMotion(step, (z) => [{ transform: `translate3d(${z * 10}%,0,0) scale(1.35)` }, { transform: "none" }], 1500);
  const lines = useStepMotion(step, (z) => [{ transform: `translate3d(${-z * 16}%,0,0) scale(0.6) rotate(${z * 8}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], 1300);
  const chrome = useStepMotion(step, (z) => [{ transform: `translate3d(${z * -30}%,${dir * 6}%,0) scale(1.8)`, opacity: 0 }, { transform: "none", opacity: 1 }], 1400);
  const side = step % 2 ? 1 : -1;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-[#010207]">
      <div ref={fluid} className="absolute inset-0">
        <div className="poster-fluid absolute inset-[-20%]">
          <span className="poster-blob poster-blob-a" />
          <span className="poster-blob poster-blob-b" />
          <span className="poster-blob poster-blob-c" />
        </div>
      </div>
      <div ref={lines} className="absolute inset-0">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-[-6%] size-[112%]">
          <g className="wave-slide" fill="none" stroke="rgb(208 221 239 / 0.09)" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
            {lns.map((d, i) => (
              <path key={i} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>      </div>
      {/* cromo líquido flutuando (Blender) */}
      <div ref={chrome} className="absolute inset-0">
        <img decoding="async" src={ASSET("chrome_a.webp")} alt="" className="poster-float absolute w-[34cqmin] max-w-none opacity-40 blur-[0.25cqmin] transition-[left,top] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] land:w-[24cqmin]" style={{ left: side > 0 ? "80%" : "-16%", top: side > 0 ? "62%" : "30%" }} onError={(e) => (e.currentTarget.style.display = "none")} />
        <img decoding="async" src={ASSET("chrome_b.webp")} alt="" className="poster-float absolute w-[26cqmin] max-w-none opacity-30 blur-[0.5cqmin] transition-[left,top] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] land:w-[18cqmin]" style={{ left: side > 0 ? "-10%" : "84%", top: side > 0 ? "86%" : "84%", animationDelay: "-3s" }} onError={(e) => (e.currentTarget.style.display = "none")} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_40%,rgb(1_2_7/0.85))]" />
    </div>
  );
}
