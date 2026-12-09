"use client";

import { ArrowRight, CalendarCheck, Check, Download, Flame, Moon, Play, Share2, Sun, Trophy, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useModel } from "@/lib/model";
import { CORTE_DIAS_VERSAO_COMPLETA, type RetroData } from "@/lib/types";
import { cn, fmt } from "@/lib/utils";
import logoBranco from "@/public/logo-tutory-branco.png";

import { NeuralBrain } from "./brain";
import { CountText, Glass3D, Num3D, Ring, Rise, Tilt } from "./fx";
import { DotSphere } from "./dot-sphere";
import { Hl, Label, Overline, Screen, Sub, Title } from "./layout";
import { GlassRipple } from "./glass-ripple";
import { RidgePeaks } from "./ridge";
import { DECK } from "./screens-deck";
import { POSTER } from "./screens-poster";

export type ScreenProps = { d: RetroData; next: () => void };
export type ScreenDef = {
  id: string;
  /** não avança sozinha — espera uma ação */
  interactive?: boolean;
  /** tempo de leitura em ms */
  duration?: number;
  Component: (p: ScreenProps) => ReactNode;
};

const d$ = (s: number) => ({ ["--d" as string]: `${s}s` });
const ASSET = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/3d/${name}`;

/* ════════ 01 · CAPA — botão power de vidro 3D + onda de vidro ════════ */
function Capa(p: ScreenProps) {
  const model = useModel();
  if (model === 2) return <CapaDeck {...p} />;
  if (model === 3) return <CapaPoster {...p} />;
  return <CapaVidro {...p} />;
}

/** clique no início: onda de vidro a partir do botão e avança */
function useStart(next: () => void) {
  const [lit, setLit] = useState<{ x: number; y: number } | null>(null);
  const start = (e: React.MouseEvent<HTMLElement>) => {
    if (lit) return;
    const stage = e.currentTarget.closest(".stage")!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    setLit({ x: r.left + r.width / 2 - stage.left, y: r.top + r.height / 2 - stage.top });
    window.setTimeout(next, 950);
  };
  return { lit, start };
}

/* Modelo 2 · capa: cérebro 3D girando 360° sobre uma plataforma de luz; botão power no canto */
function CapaDeck({ d, next }: ScreenProps) {
  const { lit, start } = useStart(next);
  return (
    <>
      {lit && <GlassRipple x={lit.x} y={lit.y} />}
      <Screen
        copy={
          <div>
            <Overline>{d.aluno.nome}, este é o</Overline>
            <h1 className="t-display rise mt-[2.4cqmin] text-[16cqmin] leading-[1] land:text-[13cqmin]" style={d$(0.08)}>
              Seu <span className="t-hl">{d.ano}</span>
            </h1>
            <Sub className="mt-[3cqmin] max-w-[64cqmin]" delay={0.24}>Cada hora contou. Veja tudo o que você construiu na Tutory este ano.</Sub>
          </div>
        }
        visual={
          <div data-hero className="relative grid aspect-square w-[min(74cqmin,100%)] place-items-center land:w-[58cqmin]">
            {/* plataforma holográfica */}
            <span aria-hidden className="holo-beam absolute bottom-[10%] left-1/2 h-[46%] w-[46%] -translate-x-1/2" />
            <span aria-hidden className="holo-ring absolute bottom-[6%] left-1/2 h-[14%] w-[64%] -translate-x-1/2" />
            <span aria-hidden className="holo-ring holo-ring-2 absolute bottom-[8.5%] left-1/2 h-[8%] w-[40%] -translate-x-1/2" />
            <span aria-hidden className="absolute inset-[16%] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.55),rgb(123_60_255/0.25)_60%,transparent)] blur-[4cqmin]" />
            <img decoding="async" src={ASSET("brain_glass_spin.webp")} alt="" className="hero-3d brain-float relative -mt-[10%] w-[82%] max-w-none" />
          </div>
        }
        aside={
          <div className="rise flex items-center gap-[3cqmin]" style={d$(0.4)}>
            <PowerButton lit={!!lit} onClick={start} className="size-[27cqmin] land:size-[17cqmin]" tone="violet" />
          </div>
        }
      />
    </>
  );
}

/** botão power de vidro (Blender) reaproveitado com outra cor por modelo */
function PowerButton({ lit, onClick, className, tone }: { lit: boolean; onClick: (e: React.MouseEvent<HTMLElement>) => void; className?: string; tone?: "violet" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Iniciar retrospectiva"
      className={cn("group relative grid place-items-center rounded-full outline-none focus-visible:ring-[0.6cqmin] focus-visible:ring-sky/70", tone === "violet" && "power-violet", className)}
    >
      <span aria-hidden className="absolute inset-[20%] rounded-full bg-[conic-gradient(from_var(--edge),transparent,#c9b8ff_12%,transparent_30%,transparent_60%,#8ec5ff_75%,transparent)] opacity-80 blur-[0.4cqmin] [animation:edge-run_4s_linear_infinite]" />
      <span aria-hidden className="absolute inset-[22.5%] rounded-full bg-[#0d0524]" />
      <span aria-hidden className={cn("absolute inset-[12%] rounded-full bg-[#7b3cff]/35 blur-[3cqmin] transition-opacity duration-700", lit ? "opacity-100" : "breathe opacity-60")} />
      <Image src={ASSET("power_idle.webp")} alt="" width={600} height={600} unoptimized className={cn("power-img absolute inset-0 size-full transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.04]", lit && "opacity-0")} />
      <Image src={ASSET("power_lit.webp")} alt="" width={600} height={600} unoptimized className={cn("power-img absolute inset-0 size-full transition-[transform,opacity] duration-500 ease-out", lit ? "scale-[0.97] opacity-100" : "opacity-0 group-hover:opacity-60")} />
    </button>
  );
}

/* Modelo 3 · capa de rua: "Seu" em marcador, "2026" em tinta escorrendo, convite torto por cima */
function CapaPoster({ d, next }: ScreenProps) {
  const { lit, start } = useStart(next);
  return (
    <>
      {lit && <GlassRipple x={lit.x} y={lit.y} />}
      <Screen
        layout="center"
        copy={
          <div className="relative">
            <Overline>{d.aluno.nome}, este é o</Overline>
            <h1 className="rise relative mt-[3cqmin] leading-[0.8]" style={d$(0.08)} aria-label={`Seu ${d.ano}`}>
              <span aria-hidden className="font-marker graffiti-tag relative z-10 block -rotate-[7deg] text-[20cqmin] land:text-[13cqmin]">Seu</span>
              <span aria-hidden className="font-cond graffiti-fill -mt-[3cqmin] block text-[26cqmin] land:text-[20cqmin]">{d.ano}</span>
            </h1>
          </div>
        }
        visual={
          <div className="relative -mt-[6cqmin] ml-[18cqmin] land:-mt-[3.5cqmin] land:ml-[22cqmin]">
            <button type="button" data-hero onClick={start} aria-label="Iniciar retrospectiva" className="invite-glow rise group relative block -rotate-[9deg] outline-none transition-transform duration-200 ease-out hover:-rotate-[6deg] active:scale-[0.97]" style={d$(0.35)}>
              <span className="invite flex w-[60cqmin] items-stretch text-left land:w-[42cqmin]">
                <span className="relative z-10 flex-1 px-[4cqmin] py-[2.8cqmin] land:px-[3cqmin] land:py-[2cqmin]">
                  <span className="block text-[3.1cqmin] font-semibold uppercase tracking-[0.3em] text-snow/60 land:text-[1.8cqmin]">Retrospectiva Tutory</span>
                  <span className="font-cond mt-[0.6cqmin] block text-[7cqmin] uppercase leading-none land:text-[5cqmin]">{lit ? "Entrando" : "Entrar →"}</span>
                </span>
                <span className="relative z-10 grid w-[13cqmin] place-items-center border-l border-dashed border-white/30 text-[3.1cqmin] font-semibold uppercase tracking-[0.2em] text-snow/75 [writing-mode:vertical-rl] land:w-[9cqmin] land:text-[1.8cqmin]">Dez · {d.ano}</span>
              </span>
            </button>
          </div>
        }
        aside={<Sub className="max-w-[64cqmin]" delay={0.5}>Cada hora contou. Veja tudo o que você construiu na Tutory este ano.</Sub>}
      />
    </>
  );
}

/* Modelo 1 · botão power de vidro */
function CapaVidro({ d, next }: ScreenProps) {
  const [lit, setLit] = useState<{ x: number; y: number } | null>(null);
  const start = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (lit) return;
    const stage = e.currentTarget.closest(".stage")!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    setLit({ x: r.left + r.width / 2 - stage.left, y: r.top + r.height / 2 - stage.top });
    window.setTimeout(next, 950);
  };
  return (
    <>
      {lit && <GlassRipple x={lit.x} y={lit.y} />}
      <Screen
        layout="center"
        floaters={false}
        copy={
          <div>
            <Overline className="text-snow/60">{d.aluno.nome}, este é o</Overline>
            <h1 className="t-display rise text-glass mt-[2cqmin] text-[16cqmin] font-extrabold leading-none tracking-[-0.04em] land:text-[13cqmin]" style={d$(0.08)}>
              Seu {d.ano}
            </h1>
          </div>
        }
        visual={
          <div className="rise flex flex-col items-center gap-[3cqmin]" style={d$(0.2)}>
            <button
              type="button"
              data-hero
              onClick={start}
              aria-label="Iniciar retrospectiva"
              className="group relative grid size-[46cqmin] place-items-center rounded-full outline-none focus-visible:ring-[0.6cqmin] focus-visible:ring-sky/70 land:size-[38cqmin]"
            >
              {/* anel de luz que circula */}
              <span aria-hidden className="absolute inset-[20%] rounded-full bg-[conic-gradient(from_var(--edge),transparent,#7FA8FF_12%,transparent_30%,transparent_60%,#3B7BF5_75%,transparent)] opacity-80 blur-[0.4cqmin] [animation:edge-run_4s_linear_infinite]" />
              <span aria-hidden className="absolute inset-[22.5%] rounded-full bg-abyss" />
              <span aria-hidden className={cn("absolute inset-[12%] rounded-full bg-beam/30 blur-[5cqmin] transition-opacity duration-700", lit ? "opacity-100" : "breathe opacity-60")} />
              {/* botão de vidro renderizado no Blender (repouso → aceso) */}
              <Image
                src={ASSET("power_idle.webp")}
                alt=""
                width={600}
                height={600}
                unoptimized
                priority
                className={cn("absolute inset-0 size-full transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.03]", lit && "opacity-0")}
              />
              <Image
                src={ASSET("power_lit.webp")}
                alt=""
                width={600}
                height={600}
                unoptimized
                className={cn("absolute inset-0 size-full transition-[transform,opacity] duration-500 ease-out", lit ? "scale-[0.97] opacity-100" : "opacity-0 group-hover:opacity-60")}
              />
            </button>
            <p className={cn("text-[3.1cqmin] font-semibold uppercase tracking-[0.4em] transition-colors duration-500", lit ? "text-sky" : "text-snow/60")}>
              {lit ? "Iniciando" : "Iniciar"}
            </p>
          </div>
        }
        aside={<Sub className="max-w-[70cqmin]" delay={0.3}>Cada hora contou. Veja tudo o que você construiu na Tutory este ano.</Sub>}
      />
    </>
  );
}

/* ════════ 02 · HORAS ════════ */
function Horas({ d }: ScreenProps) {
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você dedicou</Title></>}
      visual={
        <div className="flex flex-col items-start justify-center self-center justify-self-start land:items-center land:justify-self-center">
          <div data-hero>
            <Num3D value={d.horasEstudo} suffix="h" className="text-[26cqmin]" />
          </div>
          <Sub className="mt-[5cqmin]" delay={0.3}>de estudo na Tutory em {d.ano}.</Sub>
        </div>
      }
      aside={
        <Rise delay={0.5}>
          {/* pílula de vidro (sem caixa) */}
          <div className="glass inline-flex items-center gap-[2.4cqmin] rounded-full py-[1.6cqmin] pl-[1.6cqmin] pr-[3.6cqmin]">
            <span className="grid size-[6cqmin] shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#7FA8FF_40%,#0040C8)] text-[3.4cqmin] font-bold text-abyss land:size-[4.6cqmin] land:text-[2.2cqmin]">≈</span>
            <p className="text-[3.4cqmin] font-semibold leading-[1.2] land:text-[2.2cqmin]">{d.equivalencia}</p>
          </div>
        </Rise>
      }
    />
  );
}

/* ════════ 03 · SEQUÊNCIA — calendário que acende ════════ */
const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function Sequencia({ d }: ScreenProps) {
  const { dias, inicio } = d.maiorSequencia;
  const showPercent = d.topPercentSequencia !== undefined && d.topPercentSequencia <= 30;
  let k = 0;
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Sua maior sequência<br />foram <Hl>{dias} dias seguidos.</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={5}>
            <Card data-hero className="glass-bloom px-[3.4cqmin] py-[4cqmin] land:px-[3cqmin] land:py-[3.2cqmin]">
              <div className="grid gap-y-[1.25cqmin] land:gap-y-[1.1cqmin]">
                {MESES.map((m, mi) => (
                  <div key={m} className="flex items-center gap-[0.62cqmin] land:gap-[0.55cqmin]">
                    <span className="w-[7cqmin] shrink-0 text-[3.1cqmin] font-semibold tracking-[0.12em] text-snow/65 land:w-[5.6cqmin] land:text-[1.8cqmin]">{m}</span>
                    {Array.from({ length: 31 }, (_, di) => {
                      if (di >= DIAS_MES[mi]) return <i key={di} className="aspect-square w-[1.55cqmin] shrink-0 land:w-[min(1.75cqmin,calc((43cqw-13cqmin)/31-0.55cqmin))]" />;
                      const idx = k++;
                      const streak = idx >= inicio && idx < inicio + dias;
                      const on = d.calendario[idx];
                      const delay = { ["--d" as string]: `${0.5 + idx * 0.0045}s`, ["--s" as string]: `${(idx - inicio) * 0.03}s` };
                      return (
                        <i
                          key={di}
                          style={delay}
                          className={cn("aspect-square w-[1.55cqmin] shrink-0 rounded-full land:w-[min(1.75cqmin,calc((43cqw-13cqmin)/31-0.55cqmin))]", streak ? "streak bg-sky" : on ? "dot-in bg-electric shadow-[0_0_0.6cqmin_rgb(0_64_200/0.8)]" : "bg-white/[0.07]")}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </Card>
          </Tilt>
        </Rise>
      }
      aside={
        <Rise delay={1.9} className="flex flex-wrap gap-[2cqmin]">
          <Badge variant="outline">● {d.diasEstudados} dias estudados</Badge>
          {showPercent && <Badge>Top {d.topPercentSequencia}% da turma</Badge>}
        </Rise>
      }
    />
  );
}

/* ════════ 04 · RITMO ════════ */
const SEMANA = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
function Ritmo({ d }: ScreenProps) {
  const max = Math.max(...d.horasPorDiaSemana);
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você é da noite.<br /><Hl>{d.diaFavorito.nome} é o seu dia.</Hl></Title></>}
      visual={
        <Rise delay={0.2} className="w-full">
          <Tilt max={5}>
            <Card data-hero className="glass-bloom flex h-[44cqmin] gap-[1.8cqmin] px-[3.6cqmin] pt-[4cqmin] pb-[3cqmin] land:h-[52cqmin]">
              {d.horasPorDiaSemana.map((v, i) => {
                const top = v === max;
                return (
                  <div key={SEMANA[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-[1.5cqmin]">
                    {top && <span className="rise text-[3.1cqmin] font-bold text-sky" style={d$(1.2)}>{d.diaFavorito.media}</span>}
                    <div
                      className={cn(
                        "grow-y relative w-full overflow-hidden rounded-[1.6cqmin] border border-white/15",
                        top ? "bg-[linear-gradient(180deg,#FFFFFF,#7FA8FF_25%,#3B7BF5_55%,#0040C8)] shadow-[0_0_5cqmin_rgb(59_123_245/0.85)]" : "bg-[linear-gradient(180deg,rgb(127_168_255/0.55),rgb(59_123_245/0.08))]"
                      )}
                      style={{ height: `${(v / max) * 72}%`, ["--d" as string]: `${0.4 + i * 0.08}s` }}
                    >
                      <span className="absolute inset-y-0 left-[12%] w-[18%] bg-white/30 blur-[0.3cqmin]" />
                    </div>
                    <span className={cn("text-[3.1cqmin] font-semibold tracking-[0.1em]", top ? "text-snow" : "text-snow/65")}>{SEMANA[i]}</span>
                  </div>
                );
              })}
            </Card>
          </Tilt>
        </Rise>
      }
      aside={
        <Rise delay={0.35}>
          {/* uma barra de vidro dividida, em vez de duas caixas */}
          <div className="glass flex items-stretch rounded-full px-[4cqmin] py-[2.2cqmin] land:py-[1.6cqmin]">
            <div className="flex-1"><Label>Horário favorito</Label><p className="mt-[0.6cqmin] text-[3.6cqmin] font-extrabold land:text-[2.6cqmin]">{d.horarioFavorito.inicio} <span className="text-[3.1cqmin] font-normal text-snow/65 land:text-[2.2cqmin]">até {d.horarioFavorito.fim}</span></p></div>
            <span className="mx-[3cqmin] w-px bg-white/15" />
            <div className="flex-1"><Label>Dia mais forte</Label><p className="mt-[0.6cqmin] text-[3.6cqmin] font-extrabold land:text-[2.6cqmin]">{d.diaFavorito.nome} <span className="text-[3.1cqmin] font-normal text-snow/65 land:text-[2.2cqmin]">{d.diaFavorito.media}</span></p></div>
          </div>
        </Rise>
      }
    />
  );
}

/* ════════ 05 · RECORDE ════════ */
function RecordeFundo() {
  const model = useModel();
  // 1: esfera de pontos calma · 2: o pico do ano · 3: cromo líquido atrás do número
  if (model === 2) return <RidgePeaks className="absolute inset-x-[-18%] bottom-[-22%] h-[38%] w-[136%]" peak={0.5} layers={4} intensity={0.7} markers={1} amp={0.45} spread={1.8} wave={1} />;
  if (model === 3) return (
      <div aria-hidden className="absolute inset-[-4%] grid place-items-center">
        <img decoding="async" src={ASSET("chrome_ring.webp")} alt="" className="ring-sway w-full max-w-none opacity-90" />
      </div>
    );
  return <DotSphere className="absolute left-[12%] top-[12%] size-[76%] opacity-60" />;
}
function Recorde({ d }: ScreenProps) {
  return (
    <Screen
      layout="center"
      copy={<div><Overline>01 · Dedicação</Overline><Title>Seu dia <Hl so3>recorde</Hl></Title></div>}
      visual={
        <div className="relative grid aspect-square w-[min(66cqmin,100%)] place-items-center land:w-[54cqmin]">
          <RecordeFundo />
          <div className="relative text-center" data-hero>
            <Label>{d.recorde.data}</Label>
            <Num3D value={0} text={d.recorde.duracao} className="mt-[1.6cqmin] text-[16cqmin] land:text-[13cqmin]" />
            <Sub className="mt-[2cqmin] text-[3.4cqmin]!" delay={0.4}>em um único dia</Sub>
          </div>
        </div>
      }
      aside={<Sub delay={0.6}>Foi o seu maior mergulho do ano.</Sub>}
    />
  );
}

/* ════════ 06 · AULAS — cards que chegam da profundidade ════════ */
function Aulas({ d }: ScreenProps) {
  return (
    <Screen
      copy={
        <>
          <Overline>02 · Conteúdo</Overline>
          <div className="mt-[2cqmin] flex items-end gap-[3cqmin] land:block">
            <span data-hero className="inline-block"><Num3D value={d.aulas} className="text-[26cqmin] land:text-[20cqmin]" /></span>
            <Title className="mt-0 mb-[2cqmin] land:mt-[3cqmin]">aulas<br className="land:hidden" /> assistidas</Title>
          </div>
        </>
      }
      visual={
        <div className="w-full [perspective:140cqmin]">
          {d.cursosDestaque.slice(0, 4).map((c, i) => (
            <div key={c.nome} className="from-depth" style={{ ["--d" as string]: `${0.45 + i * 0.18}s`, marginLeft: `${i * 2}cqmin`, marginTop: i ? "1.8cqmin" : 0 }}>
              <Card className="glass-bloom flex items-center gap-[3cqmin] px-[4cqmin] py-[3.3cqmin] land:py-[2.6cqmin]">
                <div className="relative grid size-[7.6cqmin] shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#9DBBFF_30%,#0040C8_80%)] text-snow shadow-[0_0_3cqmin_rgb(59_123_245/0.7),inset_0_-0.4cqmin_0.8cqmin_rgb(0_0_0/0.35)] land:size-[6.4cqmin]">
                  <Play className="ml-[0.3cqmin] size-[2.8cqmin] fill-current" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[3.4cqmin] font-bold land:text-[2.6cqmin]">{c.nome}</p>
                  <p className="mt-[0.5cqmin] text-[3.1cqmin] text-snow/60 land:text-[2.2cqmin]">{c.detalhe}</p>
                </div>
                <div className="hidden h-[0.8cqmin] w-[12cqmin] overflow-hidden rounded-full bg-white/10 land:block">
                  <div className="grow-x h-full rounded-full bg-[linear-gradient(90deg,#3B7BF5,#D0DDEF)]" style={{ width: `${100 - i * 15}%`, ["--d" as string]: `${0.9 + i * 0.18}s` }} />
                </div>
              </Card>
            </div>
          ))}
        </div>
      }
    />
  );
}

/* ════════ 07 · TEMPO POR MATÉRIA ════════ */
function TempoMateria({ d }: ScreenProps) {
  const max = Math.max(...d.tempoPorMateria.map((m) => m.horas));
  return (
    <Screen
      copy={<><Overline>02 · Conteúdo</Overline><Title>Onde você mais<br /><Hl>investiu seu tempo</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={5}>
            <Card data-hero className="glass-bloom space-y-[5cqmin] px-[5cqmin] py-[5.6cqmin] land:space-y-[4cqmin]">
              {d.tempoPorMateria.slice(0, 3).map((m, i) => (
                <div key={m.materia}>
                  <div className="flex items-end justify-between gap-[2cqmin]">
                    <span className="text-[3.1cqmin] font-semibold land:text-[2.6cqmin]"><span className="text-glass">0{i + 1}</span>&nbsp; {m.materia}</span>
                    <Num3D value={m.horas} suffix="h" className="text-[6cqmin] land:text-[5cqmin]" />
                  </div>
                  <div className="mt-[2.4cqmin] h-[2.4cqmin] overflow-hidden rounded-full border border-white/10 bg-white/[0.06] shadow-[inset_0_0.3cqmin_0.6cqmin_rgb(0_0_0/0.4)]">
                    <div
                      className="grow-x relative h-full rounded-full bg-[linear-gradient(90deg,#0040C8,#3B7BF5_55%,#D0DDEF)] shadow-[0_0_3cqmin_rgb(59_123_245/0.7)]"
                      style={{ width: `${(m.horas / max) * 100}%`, ["--d" as string]: `${0.5 + i * 0.15}s` }}
                    >
                      <span className="absolute inset-x-[2%] top-[12%] h-[30%] rounded-full bg-white/45" />
                    </div>
                  </div>
                </div>
              ))}
            </Card>
          </Tilt>
        </Rise>
      }
    />
  );
}

/* ════════ 08 · QUESTÕES — anel de progresso ════════ */
function QuestoesFundo() {
  const model = useModel();
  if (model === 1) return <DotSphere className="absolute left-[16%] top-[16%] size-[68%] opacity-50" density={800} />;
  if (model === 3) return <div aria-hidden className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgb(0_64_200/0.35),transparent)]" />;
  return <div aria-hidden className="absolute inset-[20%] rounded-full bg-[radial-gradient(closest-side,rgb(96_72_255/0.25),transparent)]" />;
}
function Questoes({ d }: ScreenProps) {
  const pct = d.questoes.acertos / d.questoes.total;
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Você resolveu<br /><Hl>{fmt(d.questoes.total)} questões</Hl></Title></>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(68cqmin,100%)] place-items-center land:w-[54cqmin]">
          <QuestoesFundo />
          <div className="absolute inset-0"><Ring pct={pct} id="rq" stroke={34} /></div>
          <div className="relative text-center">
            <Num3D value={d.questoes.acertos} className="text-[16cqmin] land:text-[13cqmin]" />
            <Label className="mt-[3cqmin]">acertos · {Math.round(pct * 100)}%</Label>
          </div>
        </div>
      }
      aside={<Sub delay={0.5}>{fmt(d.questoes.total - d.questoes.acertos)} questões viraram a sua lista de revisão.</Sub>}
    />
  );
}

/* ════════ 09 · EVOLUÇÃO DO ACERTO ════════ */
function Evolucao({ d }: ScreenProps) {
  const pts = d.acertoMensal;
  const W = 780,
    H = 360;
  const lo = Math.min(...pts) - 6,
    hi = Math.max(...pts) + 4;
  const xy = pts.map((p, i) => [(i * W) / (pts.length - 1), H - ((p - lo) / (hi - lo)) * H] as const);
  const path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const jan = pts[0],
    dez = pts[pts.length - 1];
  const [ex, ey] = xy[xy.length - 1];
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Seu acerto subiu<br /><Hl>{dez - jan} pontos no ano.</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={6}>
            <Card data-hero className="glass-bloom p-[4.6cqmin] land:p-[3.8cqmin]">
              <div className="flex justify-between">
                <div>
                  <Label>Janeiro</Label>
                  <div className="mt-[1cqmin] text-[9cqmin] font-extrabold tracking-[-0.05em] text-snow/35 land:text-[7.5cqmin]">{jan}%</div>
                </div>
                <div className="text-right">
                  <Label>Dezembro</Label>
                  <Num3D value={dez} suffix="%" className="mt-[1cqmin] text-[9cqmin] land:text-[7.5cqmin]" />
                </div>
              </div>
              <svg viewBox={`-14 -24 ${W + 28} ${H + 48}`} className="mt-[3cqmin] w-full overflow-visible">
                <defs>
                  <linearGradient id="ev-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3B7BF5" stopOpacity=".55" />
                    <stop offset="1" stopColor="#3B7BF5" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="ev-line" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#3B7BF5" />
                    <stop offset="1" stopColor="#E6EEFF" />
                  </linearGradient>
                  <filter id="ev-glow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
                  <clipPath id="ev-clip">
                    <rect x="-14" y="-24" height={H + 48} width={W + 28} className="origin-left animate-[grow-x_1.8s_cubic-bezier(.5,0,.2,1)_.3s_both]" />
                  </clipPath>
                </defs>
                {[0.25, 0.5, 0.75].map((g) => (
                  <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgb(255 255 255 / .07)" strokeWidth="2" strokeDasharray="6 10" />
                ))}
                <path d={`${path} L${W},${H} L0,${H} Z`} fill="url(#ev-area)" clipPath="url(#ev-clip)" />
                <path d={path} pathLength={1} className="draw" fill="none" stroke="#3B7BF5" strokeWidth="16" filter="url(#ev-glow)" opacity=".8" />
                <path d={path} pathLength={1} className="draw" fill="none" stroke="url(#ev-line)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
                <circle cx={xy[0][0]} cy={xy[0][1]} r="11" fill="#0A1A3A" stroke="#7FA8FF" strokeWidth="5" />
                <g className="animate-[pop_.6s_ease-out_2s_both]" style={{ transformOrigin: `${ex}px ${ey}px`, transformBox: "view-box" }}>
                  <circle cx={ex} cy={ey} r="34" fill="#3B7BF5" opacity=".25" />
                  <circle cx={ex} cy={ey} r="15" fill="#fff" stroke="#3B7BF5" strokeWidth="6" />
                </g>
              </svg>
            </Card>
          </Tilt>
        </Rise>
      }
      aside={<Rise delay={2}><Badge>+{dez - jan} p.p. de evolução</Badge></Rise>}
    />
  );
}

/* ════════ 10 · SEGUNDO CÉREBRO — cérebro neural 3D (sem Maia) ════════ */
function SegundoCerebro({ d }: ScreenProps) {
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Seu segundo cérebro<br /><Hl>trabalhou junto</Hl></Title></>}
      visual={
        <div className="relative grid w-full place-items-center">
          <div data-hero className="relative aspect-square w-[min(70cqmin,max(30cqmin,calc(100cqh-118cqmin)),100%)] land:w-[54cqmin]">
            <NeuralBrain className="absolute inset-0 size-full" />
          </div>
          {/* chips de vidro presos ao cérebro, em alturas diferentes */}
          <Rise delay={0.6} className="absolute left-0 top-[12%] land:left-[4%]">
            <div className="glass float-slow rounded-full px-[3.4cqmin] py-[1.8cqmin]"><Label>Flashcards</Label><p className="text-[4.6cqmin] font-extrabold tabular-nums land:text-[3.4cqmin]">{fmt(d.flashcards)}</p></div>
          </Rise>
          <Rise delay={0.75} className="absolute bottom-[8%] right-0 land:right-[4%]">
            <div className="glass float-slow rounded-full px-[3.4cqmin] py-[1.8cqmin] text-right [animation-delay:-3s]"><Label>Revisão favorita</Label><p className="text-[4.6cqmin] font-extrabold land:text-[3.4cqmin]">{d.revisaoFavorita}</p></div>
          </Rise>
        </div>
      }
    />
  );
}

/* ════════ 11 · REDAÇÕES ════════ */
function Redacoes({ d }: ScreenProps) {
  const r = d.redacoes!;
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Sua melhor redação</Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={7}>
            <Card className="glass-bloom p-[5cqmin] land:p-[4cqmin]">
              <div className="flex items-start justify-between"><Label>Nota</Label>{r.top10 && <Badge>Top 10% da turma</Badge>}</div>
              <span data-hero className="inline-block"><Num3D value={r.melhorNota} className="mt-[1cqmin] text-[26cqmin] land:text-[16cqmin]" /></span>
              <div className="grow-x mt-[6cqmin] mb-[3.6cqmin] h-px bg-[linear-gradient(90deg,rgb(208_221_239/0.8),transparent)]" style={d$(0.6)} />
              <Label>Tema</Label>
              <p className="rise mt-[1.4cqmin] text-[4cqmin] font-semibold leading-[1.25] text-balance land:text-[3.2cqmin]" style={d$(0.7)}>{r.tema}</p>
            </Card>
          </Tilt>
        </Rise>
      }
      aside={<Rise delay={0.9} className="flex flex-wrap gap-[2cqmin]"><Badge variant="outline">{r.entregues} redações entregues</Badge><Badge variant="outline">Média {r.media}</Badge></Rise>}
    />
  );
}

/* ════════ 12 · MATÉRIA QUE MAIS EVOLUIU ════════ */
function MateriaEvoluiu({ d }: ScreenProps) {
  const m = d.materiaQueEvoluiu;
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>A matéria que<br /><Hl>você domou</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={6}>
            <Card className="glass-bloom px-[5cqmin] py-[6cqmin] text-center land:py-[4.6cqmin]">
              <Label>{m.materia}</Label>
              <div data-hero className="mt-[3.4cqmin] flex items-center justify-center gap-[3.4cqmin]">
                <div><div className="text-[12cqmin] font-extrabold tracking-[-0.05em] text-snow/30 land:text-[8cqmin]">{m.de}%</div><Label className="mt-[1.2cqmin]">Jan</Label></div>
                <ArrowRight className="size-[6cqmin] text-sky animate-[float_2s_ease-in-out_infinite]" />
                <div><Num3D value={m.para} suffix="%" className="text-[16cqmin] land:text-[13cqmin]" /><Label className="mt-[3cqmin]">Dez</Label></div>
              </div>
              <div className="mx-auto mt-[4.4cqmin] h-[1.8cqmin] w-full max-w-[60cqmin] overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
                <div className="h-full rounded-full bg-white/20" style={{ width: `${m.de}%` }}>
                  <div className="grow-x h-full rounded-full bg-[linear-gradient(90deg,#0040C8,#7FA8FF,#E6EEFF)] shadow-[0_0_3cqmin_#3B7BF5]" style={{ width: `${(m.para / m.de) * 100}%`, ["--d" as string]: "0.6s" }} />
                </div>
              </div>
              <Badge className="mt-[4cqmin]">+{m.para - m.de} p.p.</Badge>
            </Card>
          </Tilt>
        </Rise>
      }
      aside={<Sub delay={0.6}>De ponto fraco a ponto forte.</Sub>}
    />
  );
}

/* ════════ 13 · PROGRESSO GERAL (card claro) ════════ */
function ProgressoGeral({ d }: ScreenProps) {
  const p = d.progresso;
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>Seu progresso geral</Title></>}
      visual={
        <Rise delay={0.15} className="w-full">
          <Tilt max={6}>
            <Card className="glass-light flex justify-center p-[4.4cqmin] text-abyss land:p-[3.6cqmin]">
              <div data-hero className="relative aspect-square w-[min(50cqmin,100%)] land:w-[44cqmin]">
                <Ring pct={p.cronograma / 100} id="rp" stroke={42} track="rgb(0 64 200 / .1)" />
                <div className="absolute inset-0 grid place-content-center text-center">
                  <CountText value={p.cronograma} suffix="%" className="block text-[16cqmin] leading-none text-electric land:text-[13cqmin]" />
                  <Label className="mt-[1cqmin] text-abyss/45">do cronograma</Label>
                </div>
              </div>
            </Card>
          </Tilt>
        </Rise>
      }
      aside={
        <div className="flex gap-[2cqmin]">
          {([["Metas", p.metas], ["Módulos", p.modulos], ["Simulados", p.simulados]] as const).map(([l, v], i) => (
            <Rise key={l} delay={0.4 + i * 0.1} className="flex-1">
              <Card className="glass-light p-[3cqmin] text-abyss land:p-[2.4cqmin]">
                <Label className="text-abyss/45">{l}</Label>
                <CountText value={v} className="mt-[1cqmin] block text-[6.4cqmin] leading-none land:text-[5cqmin]" />
              </Card>
            </Rise>
          ))}
        </div>
      }
    />
  );
}

/* ════════ 14 · PERFIL — coruja de vidro 3D (Blender) ════════ */
function Perfil({ d }: ScreenProps) {
  return (
    <Screen
      layout="center"
      floaters={false}
      copy={
        <div>
          <div data-hero className="relative mx-auto mb-[-1cqmin] aspect-square w-[min(36cqmin,calc(100cqh-128cqmin))] min-w-[24cqmin] land:w-[30cqmin]">
            <Glass3D asset="owl" className="absolute left-1/2 top-1/2 w-[128%] -translate-x-1/2 -translate-y-1/2" />
          </div>
          <Overline>04 · Resultado</Overline>
          <Sub className="mt-[2cqmin]">Seu perfil de estudante é</Sub>
          <h1 className="t-display mt-[1.6cqmin] text-[12cqmin] font-extrabold leading-[1.02] tracking-[-0.04em] text-balance land:text-[9cqmin]">
            {d.perfil.nome.split(" ").map((w, i) => (
              <span key={i} className="t-glasswords rise text-glass inline-block pr-[0.25em]" style={d$(0.25 + i * 0.18)}>{w}</span>
            ))}
          </h1>
        </div>
      }
      visual={
        <Card className="glass-bloom w-full max-w-[90cqmin] divide-y divide-white/10 px-[4.6cqmin] py-[1.4cqmin] text-left land:max-w-[110cqmin] land:grid land:grid-cols-3 land:divide-x land:divide-y-0">
          {d.perfil.tracos.map((t, i) => (
            <Rise key={i} delay={0.9 + i * 0.15} className="flex gap-[2.6cqmin] py-[3cqmin] land:flex-col land:gap-[1cqmin] land:px-[2.6cqmin]">
              {(() => {
                const Icon = iconeTraco(t, i);
                return (
                  <span aria-hidden className="grid size-[6.4cqmin] shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(157_187_255/0.35),rgb(0_64_200/0.18)_70%)] text-[#cfe0ff] shadow-[inset_0_0_0_1px_rgb(157_187_255/0.25)]">
                    <Icon className="size-[3.2cqmin]" strokeWidth={1.8} />
                  </span>
                );
              })()}
              <p className="self-center text-[3.4cqmin] leading-[1.35]">{t}</p>
            </Rise>
          ))}
        </Card>
      }
    />
  );
}

/** Ícone de cada traço pelo assunto do texto (noite, constância, turma); sem numeração 01/02/03. */
function iconeTraco(t: string, i: number): LucideIcon {
  const x = t.toLowerCase();
  if (/noite|madrugada/.test(x)) return Moon;
  if (/manhã|cedo|dia claro/.test(x)) return Sun;
  if (/turma|%|top/.test(x)) return Trophy;
  if (/sequência|seguidos/.test(x)) return Flame;
  if (/dias|falha|constan/.test(x)) return CalendarCheck;
  return [Moon, CalendarCheck, Trophy][i] ?? Flame;
}

/* ════════ 15 · VÍDEO DO MENTOR (um por turma) ════════ */
function VideoMentor({ d }: ScreenProps) {
  const [playing, setPlaying] = useState(false);
  return (
    <Screen
      copy={<><Overline>Fechamento</Overline><Title>{d.aluno.nome}, seu mentor tem<br /><Hl>um recado para você.</Hl></Title></>}
      visual={
        <Rise delay={0.2} className="w-full self-center">
          <Tilt max={4}>
            <div data-hero className="glass relative w-full overflow-hidden rounded-[3.6cqmin] p-[1.2cqmin]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.6cqmin] bg-[linear-gradient(160deg,#1a2c5c,#0A1A3A_50%,#020308)] land:aspect-video">
                {playing && d.mentor.videoUrl ? (
                  <video src={d.mentor.videoUrl} className="size-full object-cover" autoPlay controls playsInline />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(59_123_245/0.55),transparent_62%)]" />
                    <div className="absolute inset-x-[4cqmin] top-[3.4cqmin] flex items-center justify-between land:inset-x-[3cqmin] land:top-[2.6cqmin]">
                      <span className="rounded-full border border-white/20 bg-white/10 px-[2cqmin] py-[0.8cqmin] text-[3.1cqmin] font-semibold uppercase tracking-[0.2em] text-snow/80 backdrop-blur land:text-[1.8cqmin]">Recado do mentor</span>
                      <span className="text-[3.1cqmin] font-semibold text-snow/70 land:text-[1.8cqmin]">{d.mentor.duracao}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Assistir ao recado do mentor"
                      onClick={() => setPlaying(true)}
                      className="absolute left-1/2 top-1/2 grid size-[19cqmin] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(255_255_255/0.5),rgb(127_168_255/0.25)_40%,rgb(0_64_200/0.35))] shadow-[0_0_8cqmin_rgb(59_123_245/0.8),inset_0_1px_0_rgb(255_255_255/0.7)] backdrop-blur-md transition hover:scale-105 land:size-[13cqmin]"
                    >
                      <span aria-hidden className="absolute inset-[-2cqmin] rounded-full border border-sky/40 breathe" />
                      <span aria-hidden className="absolute inset-[-4.5cqmin] rounded-full border border-sky/15 breathe" style={d$(1)} />
                      <Play className="ml-[1cqmin] size-[6.5cqmin] fill-snow text-snow land:size-[4.6cqmin]" />
                    </button>
                    <div className="absolute inset-x-[4cqmin] bottom-[3.6cqmin] land:inset-x-[3cqmin] land:bottom-[2.6cqmin]">
                      <div className="flex items-center gap-[2.4cqmin]">
                        <div className="size-[8cqmin] shrink-0 rounded-full border-[0.3cqmin] border-snow/80 bg-[radial-gradient(circle_at_35%_30%,#D0DDEF,#3B7BF5_45%,#0040C8)] land:size-[6cqmin]" />
                        <div>
                          <p className="text-[3.1cqmin] font-bold land:text-[2.6cqmin]">{d.mentor.nome}</p>
                          <p className="text-[3.1cqmin] text-snow/60 land:text-[2.2cqmin]">{d.mentor.mentoria}</p>
                        </div>
                      </div>
                      <div className="mt-[2.4cqmin] h-[0.6cqmin] overflow-hidden rounded-full bg-white/15">
                        <div className="h-full w-[8%] rounded-full bg-snow" />
                      </div>
                    </div>
                    {playing && !d.mentor.videoUrl && (
                      <p className="absolute inset-x-0 top-[66%] text-center text-[3.1cqmin] text-snow/80">Vídeo ainda não cadastrado para esta turma.</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </Tilt>
        </Rise>
      }
    />
  );
}

/* arte de fundo do cartão por modelo (o modelo 1 usa a onda de água) */
function CartaoArte() {
  const model = useModel();
  if (model === 2) return <RidgePeaks className="absolute inset-x-0 bottom-[30%] h-[34%] w-full opacity-80" peak={0.74} layers={3} intensity={0.7} markers={1} amp={0.55} spread={1.6} />;
  if (model === 3)
    return (
      <>
        <svg aria-hidden viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute inset-0 size-full opacity-60">
          <g fill="none" stroke="rgb(208 221 239 / 0.14)" strokeWidth="0.8">
            {Array.from({ length: 16 }, (_, k) => (
              <ellipse key={k} cx="300" cy="380" rx={18 + k * 16} ry={12 + k * 12} transform={`rotate(${-18 + k} 300 380)`} />
            ))}
          </g>
        </svg>
        <img decoding="async" src={ASSET("chrome_b.webp")} alt="" aria-hidden className="absolute bottom-[8cqw] left-[-14cqw] w-[60cqw] max-w-none opacity-70" onError={(e) => (e.currentTarget.style.display = "none")} />
      </>
    );
  return null;
}

/* ════════ 16 · CARTÃO FINAL (compartilhável; em inglês; sem nota, acerto ou concurso) ════════ */
function CartaoFinal({ d, next }: ScreenProps) {
  const [msg, setMsg] = useState<string | null>(null);
  const share = async () => {
    const text = `My ${d.ano} on Tutory: ${d.horasEstudo}h of study, ${d.maiorSequencia.dias}-day streak. ${d.perfil.nomeEn}.`;
    try {
      if (navigator.share) await navigator.share({ title: `My ${d.ano} on Tutory`, text });
      else {
        await navigator.clipboard.writeText(text);
        setMsg("Texto copiado.");
      }
    } catch {
      /* cancelado */
    }
  };
  const ganho = d.acertoMensal[d.acertoMensal.length - 1] - d.acertoMensal[0];
  const stats: [number, string, string, string][] = [
    [d.horasEstudo, "", "h", "Study hours"],
    [d.maiorSequencia.dias, "", "", "Day streak"],
    [d.aulas, "", "", "Classes"],
    [ganho, "+", " pts", "Accuracy gain"],
  ];
  const en = new Intl.NumberFormat("en-US");
  return (
    <Screen
      layout="center"
      floaters={false}
      copy={null}
      visual={
        <Rise delay={0.1} className="w-[min(84cqmin,calc(100cqh*0.8-60cqmin))] land:w-[min(50cqmin,calc(100cqh*0.8-30cqmin))]">
          <Tilt max={12}>
            {/* o cartão é um container: tudo dentro escala pela largura dele (cqw) */}
            <div
              id="cartao-compartilhavel"
              data-hero
              className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.2cqmin] bg-[radial-gradient(110%_70%_at_85%_0%,#123a9a_0%,#0A1A3A_45%,#050b1f_100%)] text-left shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_1cqmin_2cqmin_-0.5cqmin_rgb(0_6_30/0.6),0_3cqmin_8cqmin_-1cqmin_rgb(0_6_30/0.9),0_0_10cqmin_rgb(0_64_200/0.4),inset_0_1px_0_rgb(255_255_255/0.4)] [container-type:inline-size]"
            >
              <CartaoArte />
              {/* onda de luz que se move como água (referência do cartão) */}
              <svg aria-hidden viewBox="0 0 400 500" preserveAspectRatio="none" className="water card-water pointer-events-none absolute inset-0 size-full">
                <defs>
                  <linearGradient id="wv1" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#0040C8" stopOpacity="0" />
                    <stop offset=".45" stopColor="#3B7BF5" stopOpacity=".55" />
                    <stop offset=".75" stopColor="#7FA8FF" stopOpacity=".9" />
                    <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="wv2" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0" stopColor="#0040C8" stopOpacity="0" />
                    <stop offset=".6" stopColor="#D0DDEF" stopOpacity=".8" />
                    <stop offset="1" stopColor="#3B7BF5" stopOpacity="0" />
                  </linearGradient>
                  <filter id="wvblur"><feGaussianBlur stdDeviation="6" /></filter>
                </defs>
                <path d="M-40 520 C 80 430, 160 470, 240 360 S 380 230, 460 260 L 460 520 Z" fill="url(#wv1)" filter="url(#wvblur)" />
                <path d="M-40 470 C 90 410, 180 440, 250 330 S 370 210, 450 230" fill="none" stroke="url(#wv2)" strokeWidth="9" filter="url(#wvblur)" style={{ ["--d" as string]: "-3s" }} />
                <path d="M-40 455 C 90 395, 180 425, 252 318 S 372 198, 452 218" fill="none" stroke="#E6EEFF" strokeOpacity=".9" strokeWidth="1.6" style={{ ["--d" as string]: "-3s" }} />
                <path d="M-40 500 C 100 440, 200 460, 270 380 S 390 270, 470 300" fill="none" stroke="url(#wv2)" strokeWidth="2" opacity=".6" style={{ ["--d" as string]: "-6s" }} />
              </svg>
              {/* coruja 3D girando */}
              <Glass3D asset="owl" className="absolute right-[-8cqw] top-[2cqw] w-[62cqw]" />
              {/* reflexo holográfico que segue o ponteiro */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_35%_at_var(--mx,70%)_var(--my,20%),rgb(208_221_239/0.3),transparent)] mix-blend-screen" />
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.14)_0%,transparent_30%)]" />
              <div className="absolute inset-x-[8cqw] top-[8cqw] flex items-center justify-between">
                <Image src={logoBranco} alt="Tutory" className="h-[4cqw] w-auto" />
              </div>
              <div className="absolute left-[8cqw] top-[22cqw] w-[56cqw]">
                <span className="text-[2.6cqw] font-semibold uppercase tracking-[0.24em] text-sky">My {d.ano} on Tutory</span>
                <h3 className="t-cardtitle text-glass mt-[2cqw] text-[10.5cqw] font-extrabold leading-[1.02] tracking-[-0.04em]">{d.perfil.nomeEn}</h3>
                <span className="mt-[2.4cqw] block text-[2.6cqw] text-snow/70">{d.aluno.nome} · {d.mentor.mentoria}</span>
              </div>
              <div className="absolute inset-x-[8cqw] bottom-[13cqw] grid grid-cols-2 gap-[2.6cqw]">
                {stats.map(([v, pre, suf, l]) => (
                  <div key={l} className="rounded-[3.4cqw] bg-[linear-gradient(140deg,rgb(255_255_255/0.14),rgb(255_255_255/0.03))] p-[3.6cqw] shadow-[0_0_0_1px_rgb(255_255_255/0.1),inset_0_1px_0_rgb(255_255_255/0.3),0_1.2cqw_3cqw_-1cqw_rgb(0_6_30/0.7)] backdrop-blur-md">
                    <Num3D value={v} prefix={pre} suffix={suf} format={(n) => en.format(n)} className="text-[8cqw]" />
                    <div className="mt-[2.4cqw] text-[2.3cqw] font-semibold uppercase tracking-[0.16em] text-snow/65">{l}</div>
                  </div>
                ))}
              </div>
              <span className="absolute bottom-[6cqw] left-[8cqw] text-[2.4cqw] font-semibold uppercase tracking-[0.22em] text-snow/55">tutory.com.br</span>
              <span className="absolute bottom-[6cqw] right-[8cqw] text-[2.4cqw] font-semibold uppercase tracking-[0.22em] text-snow/55">#MyTutory{d.ano}</span>
            </div>
          </Tilt>
        </Rise>
      }
      aside={
        <Rise delay={0.4} className="flex flex-col items-center gap-[1.6cqmin]">
          <div className="flex flex-wrap justify-center gap-[2cqmin]">
            <Button variant="gloss" size="xl" onClick={share}><Share2 />Compartilhar</Button>
            {/* TODO: exportar #cartao-compartilhavel como PNG (ex.: html-to-image) */}
            <Button variant="glass" size="xl" onClick={() => setMsg("Exportar imagem: em breve.")}><Download />Salvar</Button>
            <Button variant="glass" size="xl" onClick={next}>Continuar<ArrowRight /></Button>
          </div>
          {msg && <p className="text-[3.1cqmin] text-snow/60">{msg}</p>}
        </Rise>
      }
    />
  );
}

/* ════════ 17 · SELO — medalha de aço escovado com gravação (Blender) ════════ */
function Selo({ d }: ScreenProps) {
  return (
    <Screen
      layout="center"
      floaters={false}
      copy={<Overline>Conquista desbloqueada</Overline>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(66cqmin,100%)] place-items-center land:w-[44cqmin]">
          <div className="absolute inset-[14%] rounded-full bg-beam/25 blur-[7cqmin] breathe" />
          <Glass3D asset="medal" className="absolute left-1/2 top-1/2 w-[150%] -translate-x-1/2 -translate-y-1/2" />
        </div>
      }
      aside={
        <div>
          <Title className="mt-0">Selo Retrospectiva {d.ano}</Title>
          <Sub className="mt-[2.2cqmin]" delay={0.3}>Agora ele fica no seu perfil, junto com as suas patentes da Tutory.</Sub>
        </div>
      }
    />
  );
}

/* ════════ 18 · META PARA O PRÓXIMO ANO ════════ */
function Meta({ d }: ScreenProps) {
  const [sel, setSel] = useState(0);
  const [ok, setOk] = useState(false);
  return (
    <Screen
      copy={<><Overline>{d.ano + 1} começa agora</Overline><Title>Qual é a sua meta<br /><Hl>para o próximo ano?</Hl></Title></>}
      visual={
        <div data-hero className="w-full space-y-[2cqmin]" role="radiogroup" aria-label="Meta">
          {d.metasSugeridas.map((m, i) => (
            <Rise key={m} delay={0.2 + i * 0.08}>
              <button
                type="button"
                role="radio"
                aria-checked={sel === i}
                onClick={() => !ok && setSel(i)}
                className={cn(
                  "glass glass-bloom flex w-full items-center justify-between rounded-[3.4cqmin] px-[4cqmin] py-[3.4cqmin] text-left transition-[filter,transform] duration-150 ease-out hover:brightness-125 active:scale-[0.98] land:py-[2.6cqmin]",
                  sel === i && "shadow-[0_0_6cqmin_rgb(59_123_245/0.6),inset_0_0_4cqmin_rgb(127_168_255/0.25)]"
                )}
              >
                <span className="text-[3.3cqmin] font-semibold land:text-[2.6cqmin]">{m}</span>
                <span className={cn("grid size-[4.8cqmin] place-items-center rounded-full border-[0.3cqmin] transition-colors land:size-[3.8cqmin]", sel === i ? "border-sky bg-[radial-gradient(circle_at_35%_30%,#fff,#7FA8FF_40%,#0040C8)]" : "border-white/30")}>
                  {sel === i && <Check className="size-[2.8cqmin]" strokeWidth={3} />}
                </span>
              </button>
            </Rise>
          ))}
        </div>
      }
      aside={
        <Rise delay={0.6} className="flex flex-col items-start gap-[2cqmin]">
          {/* TODO: POST da meta para a API da Tutory Hub */}
          <Button variant="gloss" size="xl" onClick={() => setOk(true)} disabled={ok}>
            {ok ? <><Check />Meta definida</> : <>Definir minha meta<ArrowRight /></>}
          </Button>
          <p className="text-[3.1cqmin] text-snow/60 land:text-[2.2cqmin]">
            {ok ? `Em janeiro, "${d.metasSugeridas[sel]}" vira uma meta na sua plataforma.` : "Em janeiro ela vira uma meta na sua plataforma."}
          </p>
        </Rise>
      }
    />
  );
}

/* ════════ Montagem da sequência ════════ */
export function buildSequence(d: RetroData, forceShort = false): ScreenDef[] {
  const curta = forceShort || d.diasEstudados < CORTE_DIAS_VERSAO_COMPLETA;
  // cada tela escolhe a variação do modelo ativo (2 · Deck, 3 · Pôster); sem variação, usa a base
  const s = (id: string, Base: ScreenDef["Component"], extra: Partial<ScreenDef> = {}): ScreenDef => {
    const Component = (p: ScreenProps) => {
      const model = useModel();
      const V = (model === 2 ? DECK[id] : model === 3 ? POSTER[id] : undefined) ?? Base;
      return <V {...p} />;
    };
    return { id, Component, ...extra };
  };

  const capa = s("capa", Capa, { interactive: true });
  const horas = s("horas", Horas);
  const sequencia = s("sequencia", Sequencia, { duration: 8000 });
  const recorde = s("recorde", Recorde);
  const video = s("video-mentor", VideoMentor, { interactive: true });
  const meta = s("meta", Meta, { interactive: true });

  if (curta) return [capa, horas, sequencia, recorde, video, meta];

  return [
    capa,
    horas,
    sequencia,
    s("ritmo", Ritmo),
    recorde,
    s("aulas", Aulas),
    s("tempo-materia", TempoMateria),
    s("questoes", Questoes),
    s("evolucao", Evolucao, { duration: 7500 }),
    s("segundo-cerebro", SegundoCerebro, { duration: 8000 }),
    ...(d.redacoes ? [s("redacoes", Redacoes)] : []),
    s("materia-evoluiu", MateriaEvoluiu),
    s("progresso", ProgressoGeral),
    s("perfil", Perfil, { duration: 8500 }),
    video,
    s("cartao", CartaoFinal, { interactive: true }),
    s("selo", Selo),
    meta,
  ];
}
