"use client";

/**
 * Modelo 3 · Pôster — variações de tela.
 * Vocabulário dos cartazes de referência, sem repetir "caixa": linhas de informação com fios,
 * adesivos brancos, ingressos, carimbo girando, lineup, números que sangram, contorno vazado,
 * passe "all access" com código de barras.
 */
import { ArrowRight, Check, Download, Play, Share2 } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn, fmt } from "@/lib/utils";
import logoBranco from "@/public/logo-tutory-branco.png";

import { NeuralBrain } from "./brain";
import { Num3D, Ring, Rise } from "./fx";
import { Hl, Label, Overline, Screen, Sub, Title } from "./layout";
import type { ScreenProps } from "./screens";
import { Tick, ASSET, Barcode, calendarIndex, cardStats, CircleText, d$, en, MESES, perfilNome, perfilNomeEn, SEMANA, useShare } from "./shared";

/* ───────── peças ───────── */

/** linha de informação de cartaz: colunas separadas por fios verticais, entre dois fios */
function InfoRow({ items, className, delay = 0.5 }: { items: [string, ReactNode][]; className?: string; delay?: number }) {
  return (
    <Rise delay={delay} className={cn("flex border-y border-white/30", className)}>
      {items.map(([l, v], i) => (
        <div key={l} className={cn("min-w-0 flex-1 py-[2.2cqmin] land:py-[1.8cqmin]", i ? "border-l border-white/30 pl-[3cqmin]" : "pr-[3cqmin]")}>
          <div className="t-label text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">{l}</div>
          <div className="font-cond mt-[1cqmin] text-[5.4cqmin] uppercase leading-[1.05] [overflow-wrap:anywhere] land:text-[3.4cqmin]"><Tick v={v} /></div>
        </div>
      ))}
    </Rise>
  );
}

/** adesivo branco com sombra dura azul, levemente torto */
function Sticker({ children, className, tilt = -2 }: { children: ReactNode; className?: string; tilt?: number }) {
  return (
    <span className={cn("invite-glow inline-block", className)} style={{ rotate: `${tilt}deg` }}>
      <span className="invite mini-ticket">
        <span className="relative z-10">{children}</span>
      </span>
    </span>
  );
}

/* ───────── 02 · HORAS — número que sangra + adesivo ───────── */
function Horas({ d }: ScreenProps) {
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você <Hl>dedicou</Hl></Title></>}
      visual={
        <div className="relative w-full self-center">
          <div data-hero className="-ml-[2cqmin] land:ml-0">
            <Num3D value={d.horasEstudo} suffix="h" className="text-[26cqmin] land:text-[26cqmin]" />
          </div>
          <p className="t-label mt-[3cqmin] text-[3.1cqmin] text-snow/70 land:text-[1.8cqmin]">de estudo na Tutory em {d.ano}</p>
        </div>
      }
      aside={
        <Rise delay={0.5}>
          <span className="invite-glow inline-block -rotate-[4deg]">
            <span className="invite flex items-stretch">
              <span className="relative z-10 grid w-[11cqmin] place-items-center border-r border-dashed border-white/30 font-cond text-[5cqmin] land:w-[8cqmin] land:text-[3.6cqmin]">≈</span>
              <span className="relative z-10 px-[3.4cqmin] py-[2.2cqmin]">
                <span className="block text-[3.1cqmin] font-semibold uppercase tracking-[0.28em] text-snow/60 land:text-[1.8cqmin]">Isso equivale a</span>
                <span className="font-cond mt-[0.6cqmin] block text-[4.6cqmin] uppercase leading-[1.05] land:text-[3.2cqmin]">{d.equivalencia}</span>
              </span>
            </span>
          </span>
        </Rise>
      }
    />
  );
}

/* ───────── 03 · SEQUÊNCIA — grade de LEDs crua, sem moldura ───────── */
function Sequencia({ d }: ScreenProps) {
  const { dias, inicio } = d.maiorSequencia;
  const idx = calendarIndex();
  const showPercent = d.topPercentSequencia !== undefined && d.topPercentSequencia <= 30;
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Sua maior sequência<br />foram <Hl>{dias} dias seguidos.</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full self-center">
          <div data-hero className="grid gap-y-[0.8cqmin]">
            {MESES.map((m, mi) => (
              <div key={m} className="flex items-center gap-[0.55cqmin]">
                <span className="font-cond w-[6.4cqmin] shrink-0 text-[3.1cqmin] text-snow/65 land:w-[5cqmin] land:text-[2.2cqmin]">{m}</span>
                {idx[mi].map((p, di) => {
                  if (p < 0) return <i key={di} className="h-[1.9cqmin] w-[1.6cqmin] shrink-0 land:w-[1.7cqmin]" />;
                  const streak = p >= inicio && p < inicio + dias;
                  const on = d.calendario[p];
                  return (
                    <i
                      key={di}
                      style={{ ["--d" as string]: `${0.45 + p * 0.004}s`, ["--s" as string]: `${(p - inicio) * 0.03}s` }}
                      className={cn("h-[1.9cqmin] w-[1.6cqmin] shrink-0 land:w-[1.7cqmin]", streak ? "streak bg-[#ff8a3d] shadow-[0_0_1.2cqmin_rgb(255_138_61/0.8)]" : on ? "dot-in bg-beam/35" : "bg-white/[0.05]")}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {/* início e fim da sequência anotados: o destaque não depende só da cor */}
          <p className="font-cond mt-[1.6cqmin] flex items-center gap-[1.6cqmin] text-[3.4cqmin] uppercase tracking-[0.06em] text-[#ffb27a]">
            <i className="h-[1.9cqmin] w-[1.6cqmin] bg-[#ff8a3d]" />
            {dataCurta(d.ano, inicio)} → {dataCurta(d.ano, inicio + dias - 1)}
          </p>
        </Rise>
      }
      aside={
        <InfoRow
          delay={1.6}
          items={[
            ["Dias estudados", d.diasEstudados],
            ...(showPercent ? ([["Na turma", `Top ${d.topPercentSequencia}%`]] as [string, ReactNode][]) : []),
          ]}
        />
      }
    />
  );
}

const MES_ABREV = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
function dataCurta(ano: number, dia: number) {
  const dt = new Date(ano, 0, 1 + dia);
  return `${dt.getDate()}/${MES_ABREV[dt.getMonth()]}`;
}

/* ───────── 04 · RITMO — equalizador sem caixa ───────── */
function Ritmo({ d }: ScreenProps) {
  const max = Math.max(...d.horasPorDiaSemana);
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você é da noite.<br /><Hl>{d.diaFavorito.nome} é o seu dia.</Hl></Title></>}
      visual={
        <div data-hero className="flex h-[40cqmin] w-full items-end gap-[2.4cqmin] self-center land:h-[46cqmin]">
          {d.horasPorDiaSemana.map((v, i) => {
            const top = v === max;
            return (
              <div key={SEMANA[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-[1.4cqmin]">
                {top && <Sticker className="rise mb-[0.6cqmin] text-[3.4cqmin]" tilt={3}>{d.diaFavorito.media}</Sticker>}
                <div
                  className={cn("grow-y w-full", top ? "bg-[linear-gradient(180deg,#fff,#9DB4FF_40%,#0040C8)] shadow-[0_0_4cqmin_rgb(59_123_245/0.8)]" : "bg-[repeating-linear-gradient(180deg,rgb(127_168_255/0.55)_0_0.6cqmin,transparent_0.6cqmin_1.2cqmin)]")}
                  style={{ height: `${(v / max) * 80}%`, ["--d" as string]: `${0.4 + i * 0.07}s` }}
                />
                <span className={cn("font-cond text-[3.4cqmin] land:text-[2.2cqmin]", top ? "text-snow" : "text-snow/65")}>{SEMANA[i]}</span>
              </div>
            );
          })}
        </div>
      }
      aside={<InfoRow items={[["Horário favorito", `${d.horarioFavorito.inicio}–${d.horarioFavorito.fim}`], ["Dia mais forte", d.diaFavorito.nome]]} />}
    />
  );
}

/* ───────── 06 · AULAS — lineup de festival ───────── */
function Aulas({ d }: ScreenProps) {
  return (
    <Screen
      copy={
        <>
          <Overline>02 · Conteúdo</Overline>
          <div className="mt-[2cqmin] flex items-end gap-[3cqmin] land:block">
            <span data-hero className="inline-block"><Num3D value={d.aulas} className="text-[26cqmin] land:text-[20cqmin]" /></span>
            <Title className="mt-0 mb-[2cqmin] land:mt-[2cqmin]">aulas<br /><Hl>assistidas</Hl></Title>
          </div>
        </>
      }
      visual={
        <ol className="w-full self-center border-t border-white/30">
          {d.cursosDestaque.slice(0, 4).map((c, i) => (
            <Rise key={c.nome} delay={0.4 + i * 0.12} className="flex items-baseline gap-[3cqmin] border-b border-white/30 py-[2.4cqmin] land:py-[1.8cqmin]">
              <span className="font-cond text-[3.4cqmin] text-beam land:text-[2.6cqmin]">0{i + 1}</span>
              <span className={cn("font-cond min-w-0 flex-1 truncate uppercase leading-none", i === 0 ? "t-hl text-[6.6cqmin] land:text-[5cqmin]" : "text-[5cqmin] text-snow/85 land:text-[3.8cqmin]")}>{c.nome}</span>
              <span className="hidden shrink-0 text-[3.1cqmin] text-snow/65 sm:inline land:inline land:text-[1.8cqmin]">{c.detalhe.split("·")[1]?.trim()}</span>
            </Rise>
          ))}
        </ol>
      }
    />
  );
}

/* ───────── 07 · TEMPO POR MATÉRIA — ranking com horas gigantes ───────── */
function TempoMateria({ d }: ScreenProps) {
  const max = Math.max(...d.tempoPorMateria.map((m) => m.horas));
  return (
    <Screen
      copy={<><Overline>02 · Conteúdo</Overline><Title>Onde você mais<br /><Hl>investiu seu tempo</Hl></Title></>}
      visual={
        <div data-hero className="w-full space-y-[4cqmin] self-center">
          {d.tempoPorMateria.slice(0, 3).map((m, i) => (
            <Rise key={m.materia} delay={0.3 + i * 0.15}>
              <div className="flex items-end justify-between gap-[2cqmin]">
                <span className="t-label text-[3.1cqmin] text-snow/75 land:text-[1.8cqmin]">0{i + 1} · {m.materia}</span>
                <Num3D value={m.horas} suffix="h" className={i ? "text-[9cqmin] land:text-[7cqmin]" : "text-[16cqmin] land:text-[10cqmin]"} />
              </div>
              <div className="relative mt-[1.2cqmin] h-px bg-white/25">
                <div className="grow-x absolute inset-y-[-0.2cqmin] left-0 bg-snow" style={{ width: `${(m.horas / max) * 100}%`, ["--d" as string]: `${0.5 + i * 0.15}s` }}>
                  <span className="absolute right-[-0.9cqmin] top-1/2 size-[1.8cqmin] -translate-y-1/2 rounded-full bg-snow shadow-[0_0_2cqmin_#7FA8FF]" />
                </div>
              </div>
            </Rise>
          ))}
        </div>
      }
    />
  );
}

/* ───────── 08 · QUESTÕES — anel fino e o número em destaque ───────── */
function Questoes({ d }: ScreenProps) {
  const pct = d.questoes.acertos / d.questoes.total;
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Você resolveu<br /><Hl>{fmt(d.questoes.total)} questões</Hl></Title></>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(74cqmin,100%)] place-items-center self-center land:w-[54cqmin]">
          <span aria-hidden className="absolute inset-[14%] rounded-full bg-[radial-gradient(closest-side,rgb(1_2_7/0.9),rgb(1_2_7/0.5)_70%,transparent)]" />
          <div className="absolute inset-0"><Ring pct={pct} id="rq3" stroke={16} /></div>
          <div className="relative text-center">
            <Num3D value={d.questoes.acertos} className="text-[20cqmin] land:text-[13cqmin]" />
            <div className="mt-[2.4cqmin]"><Sticker className="text-[3.6cqmin] land:text-[2.6cqmin]" tilt={-2}><Tick v={`${Math.round(pct * 100)}%`} /> de acerto</Sticker></div>
          </div>
        </div>
      }
      aside={<Sub delay={0.5}>{fmt(d.questoes.total - d.questoes.acertos)} questões viraram a sua lista de revisão.</Sub>}
    />
  );
}

/* ───────── 09 · EVOLUÇÃO — gráfico livre, números nas pontas ───────── */
function Evolucao({ d }: ScreenProps) {
  const pts = d.acertoMensal;
  const W = 780,
    H = 380;
  const lo = Math.min(...pts) - 6,
    hi = Math.max(...pts) + 4;
  const xy = pts.map((p, i) => [(i * W) / (pts.length - 1), H - ((p - lo) / (hi - lo)) * H] as const);
  const path = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const jan = pts[0],
    dez = pts[pts.length - 1];
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Seu acerto subiu<br /><Hl>{dez - jan} pontos no ano.</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="frost relative w-full self-center rounded-[1.2cqmin] p-[3.4cqmin] land:p-[2.6cqmin]">
          <div className="flex items-end justify-between">
            <div className="font-cond text-[12cqmin] leading-none text-transparent [-webkit-text-stroke:0.25cqmin_rgb(253_253_254/0.6)] land:text-[7cqmin]">{jan}%</div>
            <div data-hero><Num3D value={dez} suffix="%" className="text-[16cqmin] land:text-[13cqmin]" /></div>
          </div>
          <svg viewBox={`-10 -20 ${W + 20} ${H + 40}`} className="mt-[2cqmin] w-full overflow-visible">
            {MESES.map((m, i) => (
              <line key={m} x1={(i * W) / 11} x2={(i * W) / 11} y1="0" y2={H} stroke="rgb(255 255 255 / .08)" strokeWidth="2" />
            ))}
            <path d={path} pathLength={1} className="draw" fill="none" stroke="#fdfdfe" strokeWidth="6" strokeLinejoin="round" />
            {xy.map(([x, y], i) => (
              <rect key={i} x={x - 7} y={y - 7} width="14" height="14" fill={i === xy.length - 1 ? "#fdfdfe" : "#3B7BF5"} className="animate-[pop_.5s_ease-out_both]" style={{ animationDelay: `${0.4 + i * 0.12}s`, transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }} />
            ))}
          </svg>
          <div className="font-cond mt-[1.4cqmin] flex justify-between text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">
            <span>JAN</span><span>DEZ</span>
          </div>
        </Rise>
      }
      aside={<Rise delay={1.8}><Sticker className="text-[3.4cqmin] land:text-[2.6cqmin]" tilt={2}>+{dez - jan} p.p. de evolução</Sticker></Rise>}
    />
  );
}

/* ───────── 10 · SEGUNDO CÉREBRO — cérebro neural (o original), mais vivo, com bordas esfumadas ───────── */
function SegundoCerebro({ d }: ScreenProps) {
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Seu segundo cérebro<br /><Hl>trabalhou junto</Hl></Title></>}
      visual={
        <div className="relative grid w-full place-items-center">
          <div data-hero className="relative aspect-square w-[min(76cqmin,max(32cqmin,calc(100cqh-110cqmin)),100%)] land:w-[54cqmin]">
            <span aria-hidden className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(1_2_7/0.92),rgb(1_2_7/0.55)_65%,transparent)]" />
            <span aria-hidden className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.5),rgb(143_92_255/0.15)_60%,transparent)] blur-[3cqmin]" />
            <NeuralBrain className="brain-vivid absolute inset-0 size-full" scale={0.4} />
            <Rise delay={0.7} className="absolute left-[0%] top-[2%]">
              <Sticker className="text-[3.2cqmin] land:text-[2.2cqmin]" tilt={-4}><Tick v={fmt(d.flashcards)} /> flashcards</Sticker>
            </Rise>
            <Rise delay={0.9} className="absolute bottom-[4%] right-[0%]">
              <span className="invite-glow inline-block rotate-[3deg]">
                <span className="invite inline-block px-[3.4cqmin] py-[1.8cqmin] text-left">
                  <span className="relative z-10 block text-[3.1cqmin] font-semibold uppercase tracking-[0.24em] text-snow/60">Revisão favorita</span>
                  <span className="font-cond relative z-10 block text-[4.6cqmin] uppercase leading-[1.05] land:text-[3.4cqmin]">{d.revisaoFavorita}</span>
                </span>
              </span>
            </Rise>
          </div>
        </div>
      }
    />
  );
}

/* ───────── 11 · REDAÇÕES — nota gigante + carimbo girando ───────── */
function Redacoes({ d }: ScreenProps) {
  const r = d.redacoes!;
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Sua melhor <Hl>redação</Hl></Title></>}
      visual={
        <div className="relative w-full self-center">
          <div className="flex items-center gap-[2cqmin]">
            <span className="font-cond text-[3.4cqmin] tracking-[0.3em] text-snow/65 [writing-mode:vertical-rl] rotate-180">NOTA</span>
            <span data-hero><Num3D value={r.melhorNota} className="text-[26cqmin] land:text-[20cqmin]" /></span>
          </div>
          {r.top10 && (
            <CircleText id="stamp-red" text="Top 10% da turma · Top 10% · " className="absolute right-[-2cqmin] top-[-20cqmin] size-[20cqmin] text-snow land:right-[3cqmin] land:top-[-14cqmin] land:size-[16cqmin]">
              <span className="font-cond text-[5cqmin] land:text-[3.6cqmin]">10%</span>
            </CircleText>
          )}
          <Rise delay={0.5} className="mt-[3cqmin]">
            <Label>Tema</Label>
            <p className="font-cond mt-[1cqmin] text-[5.6cqmin] uppercase leading-[1] land:text-[3.8cqmin]">{r.tema}</p>
          </Rise>
        </div>
      }
      aside={<InfoRow delay={0.8} items={[["Entregues", r.entregues], ["Média", r.media]]} />}
    />
  );
}

/* ───────── 12 · MATÉRIA QUE MAIS EVOLUIU — placar vazado → cromado ───────── */
function MateriaEvoluiu({ d }: ScreenProps) {
  const m = d.materiaQueEvoluiu;
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>A matéria que<br /><Hl>você domou</Hl></Title></>}
      visual={
        <div data-hero className="w-full self-center">
          <Rise delay={0.1}><Sticker className="text-[3.2cqmin] land:text-[2.2cqmin]" tilt={-1.5}>{m.materia}</Sticker></Rise>
          <div className="mt-[3cqmin] flex items-end justify-between gap-[2cqmin]">
            <div>
              <span className="t-label text-[3.1cqmin] text-snow/65">Jan</span>
              <div className="font-cond text-[20cqmin] leading-[0.85] text-transparent [-webkit-text-stroke:0.3cqmin_rgb(253_253_254/0.55)] land:text-[13cqmin]">{m.de}%</div>
            </div>
            <ArrowRight className="mb-[4cqmin] size-[7cqmin] shrink-0 text-beam" />
            <div className="text-right">
              <span className="t-label text-[3.1cqmin] text-snow/65">Dez</span>
              <Num3D value={m.para} suffix="%" className="block text-[20cqmin] land:text-[13cqmin]" />
            </div>
          </div>
        </div>
      }
      aside={<InfoRow items={[["Evolução", `+${m.para - m.de} p.p.`], ["Status", "Ponto forte"]]} />}
    />
  );
}

/* ───────── 13 · PROGRESSO — anel cromado + linha de dados ───────── */
function ProgressoGeral({ d }: ScreenProps) {
  const p = d.progresso;
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>Seu progresso <Hl>geral</Hl></Title></>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(62cqmin,100%)] place-items-center self-center land:w-[46cqmin]">
          <Ring pct={p.cronograma / 100} id="rp3" stroke={18} />
          <div className="absolute inset-0 grid place-content-center text-center">
            <Num3D value={p.cronograma} suffix="%" className="text-[20cqmin] land:text-[13cqmin]" />
            <Label className="mt-[2cqmin]">do cronograma</Label>
          </div>
        </div>
      }
      aside={<InfoRow items={[["Metas", p.metas], ["Módulos", p.modulos], ["Simulados", p.simulados]]} />}
    />
  );
}

/* ───────── 14 · PERFIL — "O Soldado Constante": plaqueta de identificação 3D com patente ───────── */
function Perfil({ d }: ScreenProps) {
  const nome = perfilNome(d, 3).split(" ");
  return (
    <Screen
      copy={
        <div className="relative">
          <Sub>Seu perfil de estudante é</Sub>
          <h1 className="t-display relative mt-[1.6cqmin] text-[16cqmin] land:text-[9cqmin]">
            {nome.map((w, i) => (
              <span key={i} className={cn("rise inline-block pr-[0.2em]", i === nome.length - 1 && "t-hl")} style={d$(0.2 + i * 0.16)}>{w}</span>
            ))}
          </h1>
          <div className="rise mt-[1.6cqmin] flex items-center gap-[1cqmin] text-[#ffd35c]" style={d$(0.7)} aria-label="Patente: três estrelas">
            {[0, 1, 2].map((i) => <span key={i} className="text-[4cqmin] leading-none drop-shadow-[0_0_1cqmin_rgb(255_211_92/0.6)] land:text-[2.6cqmin]">★</span>)}
            <span className="ml-[1cqmin] text-[3.1cqmin] font-semibold uppercase tracking-[0.26em] text-snow/60 land:text-[1.8cqmin]">Patente de constância</span>
          </div>
        </div>
      }
      visual={
        <div className="relative grid w-full place-items-center">
          <span aria-hidden className="absolute size-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.35),transparent)] blur-[3cqmin]" />
          <img decoding="async" src={ASSET("dogtag_v.webp")} alt="" aria-hidden data-hero className="relative -translate-x-[9cqmin] h-[min(86cqmin,calc(100cqh-112cqmin))] min-h-[40cqmin] w-auto max-w-none land:-translate-x-[6cqmin] land:h-[74cqmin]" />
        </div>
      }
      aside={
        <ol className="space-y-[1.2cqmin]">
          {d.perfil.tracos.map((t, i) => (
            <Rise key={i} delay={0.9 + i * 0.12} className="flex items-baseline gap-[2.4cqmin] border-b border-dashed border-white/25 pb-[1.2cqmin]">
              <span className="font-cond text-[3.4cqmin] text-beam land:text-[2.2cqmin]">0{i + 1}</span>
              <span className="text-[3.4cqmin] land:text-[2.2cqmin]">{t}</span>
            </Rise>
          ))}
        </ol>
      }
    />
  );
}

/* ───────── 15 · VÍDEO — cartaz de vídeo com selo girando ───────── */
function VideoMentor({ d }: ScreenProps) {
  const [playing, setPlaying] = useState(false);
  const nomes = d.mentor.nome.replace(/^Prof(a)?\.\s*/i, "").split(" ").filter((w) => w.length > 2);
  const iniciais = (nomes[0]?.[0] ?? "") + (nomes.length > 1 ? nomes[nomes.length - 1][0] : "");
  return (
    <Screen
      copy={<><Overline>Fechamento</Overline><Title className="mb-[3cqmin]"><span className="signature">{d.aluno.nome},</span><br />seu mentor tem um recado para você.</Title></>}
      visual={
        <Rise delay={0.2} className="mx-auto w-full max-w-[calc(100cqh-84cqmin)] self-center wide:max-w-none">
          <div data-hero className="edge-light relative aspect-square w-full overflow-hidden rounded-[1.4cqmin] wide:aspect-video bg-[radial-gradient(90%_70%_at_30%_20%,#3B7BF5,#0040C8_40%,#020308_85%)] land:aspect-video">
            {playing && d.mentor.videoUrl ? (
              <video src={d.mentor.videoUrl} className="size-full object-cover" autoPlay controls playsInline />
            ) : (
              <>
                <div className="absolute inset-0 opacity-30 [background:repeating-linear-gradient(0deg,rgb(255_255_255/0.08)_0_1px,transparent_1px_4px)]" />
                <span className="font-cond absolute left-[3cqmin] top-[3cqmin] text-[3.1cqmin] tracking-[0.3em] text-snow/80 [writing-mode:vertical-rl] land:text-[1.8cqmin]">RECADO · {d.mentor.duracao}</span>
                <button type="button" aria-label="Assistir ao recado do mentor" onClick={() => setPlaying(true)} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ease-out active:scale-[0.96]">
                  <CircleText id="play-txt" text="Assistir · recado do mentor · " className="size-[30cqmin] text-snow wide:size-[22cqmin]">
                    <span className="grid size-[13cqmin] place-items-center rounded-full bg-snow text-abyss wide:size-[9cqmin]"><Play className="ml-[0.6cqmin] size-[5cqmin] fill-current wide:size-[3.6cqmin]" /></span>
                  </CircleText>
                </button>
                <div className="absolute bottom-[3cqmin] left-[8cqmin] flex items-center gap-[2cqmin] land:left-[6cqmin]">
                  <span className="font-cond grid size-[9cqmin] place-items-center bg-snow text-[4cqmin] text-abyss land:size-[6.4cqmin] land:text-[2.6cqmin]">{iniciais}</span>
                  <div>
                    <p className="font-cond text-[4cqmin] uppercase leading-none land:text-[2.6cqmin]">{d.mentor.nome}</p>
                    <p className="mt-[0.6cqmin] text-[3.1cqmin] text-snow/70 land:text-[1.8cqmin]">{d.mentor.mentoria}</p>
                  </div>
                </div>
                {playing && !d.mentor.videoUrl && <p className="absolute inset-x-0 top-[72%] text-center text-[3.1cqmin] text-snow/85">Vídeo ainda não cadastrado para esta turma.</p>}
              </>
            )}
          </div>
        </Rise>
      }
    />
  );
}

/* ───────── 16 · CARTÃO — passe "all access" com canhoto e código de barras ───────── */
function CartaoFinal({ d, next }: ScreenProps) {
  const { msg, setMsg, share } = useShare(d);
  const stats = cardStats(d);
  return (
    <Screen
      layout="center"
      copy={null}
      visual={
        <Rise delay={0.1} className="w-[min(80cqmin,calc(100cqh*0.8-58cqmin))] land:w-[min(46cqmin,calc(100cqh*0.8-30cqmin))]">
          <div id="cartao-compartilhavel" data-hero className="pass relative aspect-[4/5] w-full overflow-hidden text-left [container-type:inline-size]">
            <svg aria-hidden viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute inset-0 size-full opacity-50">
              <g fill="none" stroke="rgb(208 221 239 / 0.16)" strokeWidth="0.8">
                {Array.from({ length: 14 }, (_, k) => (
                  <ellipse key={k} cx="330" cy="120" rx={16 + k * 15} ry={12 + k * 11} transform={`rotate(${-20 + k} 330 120)`} />
                ))}
              </g>
            </svg>
            <div aria-hidden className="pass-glow absolute inset-0" />
            <img decoding="async" src={ASSET("dogtag_v.webp")} alt="" aria-hidden className="absolute right-[12cqw] top-[-14cqw] h-[66cqw] w-auto max-w-none drop-shadow-[0_1.4cqw_2cqw_rgb(0_0_0/0.6)]" />
            <div className="absolute inset-x-[7cqw] top-[7cqw] flex items-center gap-[2cqw]">
              <Image src={logoBranco} alt="Tutory" className="h-[3.8cqw] w-auto" />
            </div>
            <div className="absolute left-[7cqw] top-[20cqw] w-[58cqw]">
              <span className="invite-glow inline-block -rotate-[3deg]">
                <span className="invite flex items-stretch">
                  <span className="relative z-10 px-[3cqw] py-[1.6cqw] font-cond text-[3.4cqw] uppercase leading-none">All access</span>
                  <span className="relative z-10 border-l border-dashed border-white/30 px-[2cqw] py-[1.6cqw] text-[2.2cqw] font-semibold uppercase tracking-[0.2em] text-snow/75">{d.ano}</span>
                </span>
              </span>
              <h3 className="t-cardtitle mt-[3cqw] text-[10cqw]">
                {perfilNomeEn(d, 3).split(" ").slice(0, -1).join(" ")} <span className="font-marker card-marker inline-block -rotate-[4deg]">{perfilNomeEn(d, 3).split(" ").slice(-1)}</span>
              </h3>
              <span className="mt-[1.6cqw] block text-[2.6cqw] text-snow/70">{d.aluno.nome} · {d.mentor.mentoria}</span>
            </div>
            <div className="absolute inset-x-[7cqw] bottom-[27cqw] grid grid-cols-2 border-t border-white/30">
              {stats.map(([v, pre, suf, l], i) => (
                <div key={l} className={cn("border-b border-white/30 py-[2.4cqw]", i % 2 ? "border-l pl-[3.6cqw]" : "pr-[3.6cqw]")}>
                  <div className="text-[2.1cqw] font-semibold uppercase tracking-[0.2em] text-snow/55">{l}</div>
                  <Num3D value={v} prefix={pre} suffix={suf} format={(n) => en.format(n)} className="mt-[1cqw] text-[9cqw]" />
                </div>
              ))}
            </div>
            {/* canhoto destacável */}
            <div className="absolute inset-x-0 bottom-0 h-[20cqw] border-t-2 border-dashed border-white/35 bg-snow/[0.04]">
              <span className="absolute left-[-3cqw] top-[-3cqw] size-[6cqw] rounded-full bg-abyss" />
              <span className="absolute right-[-3cqw] top-[-3cqw] size-[6cqw] rounded-full bg-abyss" />
              <div className="absolute inset-x-[7cqw] top-[4.4cqw] flex items-end justify-between gap-[4cqw]">
                <Barcode seed={`${d.aluno.nome}${d.ano}`} className="h-[9cqw] w-[44cqw] text-snow/85" />
                <div className="text-right text-[2.2cqw] font-semibold uppercase leading-[1.5] tracking-[0.2em] text-snow/60">tutory.com.br<br />#MyTutory{d.ano}</div>
              </div>
            </div>
          </div>
        </Rise>
      }
      aside={
        <Rise delay={0.4} className="flex flex-col items-center gap-[1.6cqmin]">
          <div className="flex flex-wrap justify-center gap-[2cqmin]">
            <Button variant="gloss" size="xl" onClick={share}><Share2 />Compartilhar</Button>
            <Button variant="glass" size="xl" onClick={() => setMsg("Exportar imagem: em breve.")}><Download />Salvar</Button>
            <Button variant="glass" size="xl" onClick={next}>Continuar<ArrowRight /></Button>
          </div>
          {msg && <p className="text-[3.1cqmin] text-snow/60">{msg}</p>}
        </Rise>
      }
    />
  );
}

/* ───────── 17 · SELO — esfera de aço escovado gravada a laser, girando 360° ───────── */
function Selo({ d }: ScreenProps) {
  return (
    <Screen
      layout="center"
      copy={<Overline>Conquista desbloqueada</Overline>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(66cqmin,100%)] place-items-center land:w-[44cqmin]">
          <span aria-hidden className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.45),transparent)] blur-[4cqmin]" />
          <span aria-hidden className="absolute bottom-[0%] left-1/2 h-[10%] w-[56%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.7),transparent)]" />
          <img decoding="async" src={ASSET("steel_sphere_spin.webp")} alt="" className="hero-3d relative w-[72%] max-w-none" />
        </div>
      }
      aside={
        <div>
          <Title className="mt-0">Selo Retrospectiva <Hl><span className="text-[1.45em]">{d.ano}</span></Hl></Title>
          <Sub className="mt-[2.2cqmin]" delay={0.3}>Agora ele fica no seu perfil, junto com as suas patentes da Tutory.</Sub>
        </div>
      }
    />
  );
}

/* ───────── 18 · META — ingressos destacáveis ───────── */
function Meta({ d }: ScreenProps) {
  const [sel, setSel] = useState(0);
  const [ok, setOk] = useState(false);
  return (
    <Screen
      copy={<><Overline>{d.ano + 1} começa agora</Overline><Title>Qual é a sua meta<br /><Hl>para o próximo ano?</Hl></Title></>}
      visual={
        <div data-hero className="w-full space-y-[1.8cqmin] self-center" role="radiogroup" aria-label="Meta">
          {d.metasSugeridas.map((m, i) => (
            <Rise key={m} delay={0.2 + i * 0.08}>
              <button
                type="button"
                role="radio"
                aria-checked={sel === i}
                onClick={() => !ok && setSel(i)}
                className={cn("ticket flex w-full items-stretch text-left transition-transform duration-150 ease-out active:scale-[0.98]", sel === i && "ticket-on")}
              >
                <span className="font-cond grid w-[11cqmin] place-items-center border-r border-dashed border-white/30 text-[4cqmin] land:w-[8cqmin] land:text-[3cqmin]">0{i + 1}</span>
                <span className="font-cond flex-1 px-[3.4cqmin] py-[2.6cqmin] text-[4.4cqmin] uppercase leading-none land:py-[2cqmin] land:text-[3.2cqmin]">{m}</span>
                <span className="grid w-[10cqmin] place-items-center land:w-[7cqmin]">{sel === i && <Check className="size-[3.6cqmin]" strokeWidth={3} />}</span>
              </button>
            </Rise>
          ))}
        </div>
      }
      aside={
        <Rise delay={0.6} className="flex flex-col items-start gap-[2cqmin]">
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

export const POSTER: Record<string, (p: ScreenProps) => ReactNode> = {
  horas: Horas,
  sequencia: Sequencia,
  ritmo: Ritmo,
  aulas: Aulas,
  "tempo-materia": TempoMateria,
  evolucao: Evolucao,
  "segundo-cerebro": SegundoCerebro,
  redacoes: Redacoes,
  questoes: Questoes,
  "materia-evoluiu": MateriaEvoluiu,
  progresso: ProgressoGeral,
  perfil: Perfil,
  "video-mentor": VideoMentor,
  cartao: CartaoFinal,
  selo: Selo,
  meta: Meta,
};
