"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MODELOS, ModelContext, type Model } from "@/lib/model";
import type { RetroData } from "@/lib/types";
import { cn } from "@/lib/utils";
import logoBranco from "@/public/logo-tutory-branco.png";

import { DeckBackdrop, FilmGrain, PosterBackdrop } from "./backdrops";
import { NeuralField } from "./neural";
import { buildSequence } from "./screens";

const DURACAO_PADRAO = 7000;

/**
 * Player em tela cheia.
 * Celular (retrato): formato stories. Desktop/TV (paisagem): layout em duas colunas.
 * Toque/clique à direita avança, à esquerda volta; segurar pausa; setas e espaço no teclado.
 */
export function StoryPlayer({ data, curta = false, inicio = 0, modelo = 1 }: { data: RetroData; curta?: boolean; inicio?: number; modelo?: Model }) {
  const [model, setModel] = useState<Model>(modelo);
  const screens = useMemo(() => buildSequence(data, curta), [data, curta]);
  const [idx, setIdx] = useState(() => Math.max(0, Math.min(inicio, screens.length - 1)));
  // tela que está saindo (fica montada durante a transição parallax) e direção da navegação
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const wasHeld = useRef(false);

  const screen = screens[idx];
  const duration = screen.duration ?? DURACAO_PADRAO;
  const running = !screen.interactive && !paused && !held;

  const leaveTimer = useRef<number | null>(null);
  const go = useCallback(
    (to: number) => {
      const target = Math.max(0, Math.min(screens.length - 1, to));
      if (target === idx) return;
      setDir(target > idx ? 1 : -1);
      setLeaving(idx);
      setIdx(target);
      setProgress(0);
      if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
      leaveTimer.current = window.setTimeout(() => setLeaving(null), model === 3 ? 1300 : 680);
    },
    [screens.length, idx, model]
  );
  const next = useCallback(() => go(idx + 1), [go, idx]);
  const prev = useCallback(() => go(idx - 1), [go, idx]);

  // avanço automático
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let p = progress;
    const tick = (now: number) => {
      p += (now - last) / duration;
      last = now;
      if (p >= 1) {
        next();
        return;
      }
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, duration, next, idx]);

  // teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") next();
      else if (e.key === "ArrowLeft" || e.key === "PageUp") prev();
      else if (e.key.toLowerCase() === "m") changeModel(model === 3 ? 1 : ((model + 1) as Model));
      else if (e.key === " " || e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPaused((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, prev, model]);

  // desempenho: depois que a tela abre, baixa em segundo plano os 3D do modelo ativo (sem travar a primeira tela)
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const porModelo: Record<Model, string[]> = {
      1: ["owl.webp", "medal.webp"],
      2: ["brain_glass_spin.webp", "emerald_spin.webp", "medal_spin.webp"],
      3: ["chrome_ring.webp", "dogtag_v.webp", "steel_sphere_spin.webp"],
    };
    const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as Window & { requestIdleCallback: (f: () => void) => number }).requestIdleCallback(cb) : window.setTimeout(cb, 1500));
    idle(() => porModelo[model].forEach((f) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = `${base}/3d/${f}`;
    }));
  }, [model]);

  /** troca de modelo: mantém a tela atual e guarda a escolha na URL (?modelo=2) */
  const changeModel = (m: Model) => {
    if (m === model) return;
    setLeaving(null);
    setModel(m);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("modelo", String(m));
      window.history.replaceState(null, "", u);
    } catch {
      /* sem URL (ambiente de teste) */
    }
  };
  const zig = idx % 2 ? 1 : -1;

  const isControl = (t: EventTarget | null) =>
    !!(t as HTMLElement | null)?.closest("button, a, video, input, [role='radio'], [role='switch'], [data-nav]");

  const onPointerDown = (e: React.PointerEvent) => {
    if (isControl(e.target)) return;
    wasHeld.current = false;
    holdTimer.current = window.setTimeout(() => {
      wasHeld.current = true;
      setHeld(true);
    }, 240);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    if (isControl(e.target)) return;
    if (wasHeld.current) {
      setHeld(false);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.3) prev();
    else next();
  };


  return (
    <ModelContext.Provider value={model}>
    <main
      data-model={model}
      className="stage-root relative h-dvh w-dvw select-none overflow-hidden bg-abyss text-snow"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setHeld(false)}
      onPointerLeave={() => {
        if (holdTimer.current) window.clearTimeout(holdTimer.current);
        setHeld(false);
      }}
      aria-roledescription="stories"
      aria-label={`Retrospectiva ${data.ano}`}
    >
      {model === 1 && (
        <>
          {/* fundo: azul profundo estático */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_60%,#071331_0%,#020308_70%)]" />
          {/* rede neural sutil, com parallax leve na troca de tela */}
          <NeuralField stepKey={screen.id} dir={dir} />
        </>
      )}
      {model === 2 && <DeckBackdrop step={idx} dir={dir} />}
      {model === 3 && <PosterBackdrop step={idx} dir={dir} />}

      {/* Coluna da história: no celular ocupa a tela toda; no desktop vira uma coluna central
          vertical (como stories), com o fundo continuando nas laterais. As medidas internas (cqmin)
          passam a valer em relação a essa coluna. */}
      <div className="stage story-col">
      {/* tela que sai e tela que entra (parallax: texto e visual se movem em velocidades diferentes) */}
      <div className={cn("absolute inset-0", model === 3 && "zz-camera")}>
      {[leaving, idx].map((i) => {
        if (i === null) return null;
        const sc = screens[i];
        const C = sc.Component;
        const out = i !== idx;
        return (
          <section
            key={`${sc.id}-${model}`}
            data-screen={sc.id}
            aria-hidden={out || undefined}
            aria-live={out ? undefined : "polite"}
            aria-label={out ? undefined : `Tela ${idx + 1} de ${screens.length}`}
            className={cn("absolute inset-0", out ? "screen-leave" : "screen-enter")}
            style={{ ["--dir" as string]: dir, ["--zig" as string]: out ? -zig : zig }}
          >
            <C d={data} next={next} />
          </section>
        );
      })}

      </div>

      {/* reflexo de vidro na frente durante a troca (terceira camada do parallax) */}
      {leaving !== null && model === 1 && (
        <span key={`sheen-${idx}`} aria-hidden className="px-sheen pointer-events-none absolute inset-0 z-10" style={{ ["--dir" as string]: dir }} />
      )}

      {/* modelo Deck: fio de luz que varre a página na troca */}
      {leaving !== null && model === 2 && (
        <span key={`wipe-${idx}`} aria-hidden className="deck-wipe pointer-events-none absolute inset-y-0 z-10 w-px" style={{ ["--dir" as string]: dir }} />
      )}

      {/* fólio: numeração de página no rodapé (modelos 2 e 3) */}
      {model !== 1 && (
        <div aria-hidden className={cn("pointer-events-none absolute inset-x-[8.9cqmin] bottom-[3.4cqmin] z-10 flex items-end justify-between tabular-nums land:inset-x-[3cqw] land:bottom-[2.4cqmin]", model === 3 ? "folio-poster" : "folio-deck")}>
          <span>{model === 3 ? `Nº ${String(idx + 1).padStart(2, "0")}` : `Retrospectiva Tutory · ${data.ano}`}</span>
          <span>{model === 3 ? `Seu ano · ${data.ano}` : `${String(idx + 1).padStart(2, "0")} / ${String(screens.length).padStart(2, "0")}`}</span>
        </div>
      )}


      {/* barras de progresso */}
      <div className="absolute inset-x-[5.6cqmin] top-[5cqmin] z-20 flex gap-[0.6cqmin] land:inset-x-[3cqw] land:top-[3cqmin]">
        {screens.map((s, i) => {
          const v = i < idx ? 1 : i === idx ? (screen.interactive ? 1 : progress) : 0;
          return (
            <button
              key={s.id}
              type="button"
              data-nav
              aria-label={`Ir para a tela ${i + 1}`}
              onClick={() => go(i)}
              className="group relative h-[2.4cqmin] flex-1 land:h-[1.8cqmin]"
            >
              <span className="absolute inset-x-0 top-1/2 h-[0.5cqmin] -translate-y-1/2 overflow-hidden rounded-full bg-white/20 transition-[height] group-hover:h-[0.8cqmin] land:h-[0.35cqmin]">
                <span className="block h-full origin-left rounded-full bg-snow" style={{ transform: `scaleX(${v})` }} />
              </span>
            </button>
          );
        })}
      </div>

      {/* cabeçalho */}
      <header className="pointer-events-none absolute inset-x-[8.9cqmin] top-[10cqmin] z-20 flex items-center justify-between land:inset-x-[3cqw] land:top-[6.4cqmin]">
        <Image src={logoBranco} alt="Tutory" className="h-[3.6cqmin] w-auto land:h-[2.8cqmin]" priority />
        <div className="pointer-events-auto flex items-center gap-[2cqmin]">
          <span className="hidden text-[1.8cqmin] font-medium uppercase tracking-[0.24em] text-snow/65 land:inline">Retrospectiva {data.ano}</span>
          
          {/* seletor de modelo visual */}
          <div role="radiogroup" aria-label="Modelo visual" data-nav className="model-switch flex h-[6cqmin] items-center gap-[0.4cqmin] rounded-full p-[0.6cqmin] land:h-[4.4cqmin] land:p-[0.45cqmin]">
            <span className="px-[1.4cqmin] text-[3.1cqmin] font-semibold uppercase tracking-[0.16em] text-snow/65 land:px-[1cqmin] land:text-[1.8cqmin]">Modelo</span>
            {MODELOS.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={model === m.id}
                aria-label={`Modelo ${m.id}: ${m.nome}`}
                title={`Modelo ${m.id} · ${m.nome} (tecla M)`}
                onClick={() => changeModel(m.id)}
                className={cn(
                  "relative h-full min-w-[6.4cqmin] rounded-full px-[1.2cqmin] text-[3.1cqmin] font-bold tabular-nums transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.96] after:absolute after:inset-[-0.8cqmin] after:content-[''] land:min-w-[4.6cqmin] land:text-[1.8cqmin]",
                  model === m.id ? "bg-snow text-abyss" : "text-snow/70 hover:text-snow"
                )}
              >
                0{m.id}
              </button>
            ))}
          </div>
          <button
            type="button"
            data-nav
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Continuar" : "Pausar"}
            className="glass grid size-[6cqmin] place-items-center rounded-full land:size-[4.4cqmin]"
          >
            {paused ? <Play className="size-[2.4cqmin] fill-current land:size-[1.8cqmin]" /> : <Pause className="size-[2.4cqmin] fill-current land:size-[1.8cqmin]" />}
          </button>
        </div>
      </header>

      {/* setas (paisagem / mouse) */}
      {idx > 0 && (
        <button
          type="button"
          data-nav
          onClick={prev}
          aria-label="Tela anterior"
          className="glass absolute left-[2cqw] top-1/2 z-20 hidden size-[6cqmin] -translate-y-1/2 place-items-center rounded-full opacity-60 transition hover:opacity-100 pointer-fine:grid"
        >
          <ChevronLeft className="size-[3cqmin]" />
        </button>
      )}
      {idx < screens.length - 1 && (
        <button
          type="button"
          data-nav
          onClick={next}
          aria-label="Próxima tela"
          className="glass absolute right-[2cqw] top-1/2 z-20 hidden size-[6cqmin] -translate-y-1/2 place-items-center rounded-full opacity-60 transition hover:opacity-100 pointer-fine:grid"
        >
          <ChevronRight className="size-[3cqmin]" />
        </button>
      )}

      {/* dica de navegação */}
      {!screen.interactive && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[8cqmin] z-10 text-center text-[3.1cqmin] font-medium uppercase tracking-[0.24em] text-snow/65 land:bottom-[4.5cqmin] land:text-[1.8cqmin]">
          <span className="pointer-fine:hidden">Toque para continuar · segure para pausar</span>
          <span className="hidden pointer-fine:inline">Clique ou use ← → · espaço pausa</span>
        </p>
      )}
      {(paused || held) && (
        <div className="pointer-events-none absolute left-1/2 top-[16cqmin] z-20 -translate-x-1/2 rounded-full bg-black/40 px-[2.4cqmin] py-[1cqmin] text-[3.1cqmin] uppercase tracking-[0.2em] text-snow/70 backdrop-blur land:top-[10cqmin] land:text-[1.8cqmin]">
          Pausado
        </div>
      )}
      </div>

      {/* granulado sobre a tela inteira, por cima da coluna e do fundo */}
      <FilmGrain model={model} />
    </main>
    </ModelContext.Provider>
  );
}
