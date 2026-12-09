"use client";

/**
 * Modelo 2 · Deck — variações de tela.
 * Linguagem de relatório/apresentação de dados: cada tela usa uma forma de visualização diferente
 * (unidades, mapa de calor com legenda, colunas com eixo, tabela, barra empilhada, linha com
 * anotação, medidor, slope chart, barras de meta, janela de vídeo, relatório anual).
 * Quase nada fica dentro de "caixa": fios, eixos e grades organizam o conteúdo.
 */
import { ArrowRight, Check, Download, Play, Share2 } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn, fmt } from "@/lib/utils";
import logoBranco from "@/public/logo-tutory-branco.png";

import { Num3D, Ring, Rise } from "./fx";
import { Hl, Label, Overline, Screen, Sub, Title } from "./layout";
import { RidgePeaks } from "./ridge";
import type { ScreenProps } from "./screens";
import { Tick, ASSET, calendarIndex, cardStats, d$, en, MESES, perfilNome, perfilNomeEn, SEMANA, trajetoriaEn, useShare } from "./shared";

/* ───────── peças ───────── */

/** linha de KPIs separados por fios (sem caixa) */
function Kpis({ items, delay = 0.5, className }: { items: [string, ReactNode, string?][]; delay?: number; className?: string }) {
  return (
    <Rise delay={delay} className={cn("grid border-t border-[rgb(170_190_255/0.18)]", className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
      {items.map(([l, v, note], i) => (
        <div key={l} className={cn("pt-[2.4cqmin]", i && "border-l border-[rgb(170_190_255/0.18)] pl-[3cqmin]")}>
          <div className="t-label text-[3.1cqmin] text-[rgb(170_190_255/0.7)] land:text-[1.8cqmin]">{l}</div>
          <div className="mt-[1cqmin] text-[6cqmin] font-semibold leading-none tracking-[-0.04em] tabular-nums land:text-[4.4cqmin]"><Tick v={v} /></div>
          {note && <div className="mt-[0.8cqmin] text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">{note}</div>}
        </div>
      ))}
    </Rise>
  );
}

/** nota de rodapé de gráfico */
function Fonte({ children }: { children: ReactNode }) {
  return <p className="mt-[2cqmin] text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">{children}</p>;
}

/* ───────── 02 · HORAS — gráfico de unidades ───────── */
function Horas({ d }: ScreenProps) {
  const n = Math.max(1, Math.min(40, parseInt(d.equivalencia, 10) || 12));
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você dedicou</Title></>}
      visual={
        <div className="w-full self-center">
          <div data-hero><Num3D value={d.horasEstudo} suffix="h" className="text-[26cqmin] land:text-[20cqmin]" /></div>
          <Sub className="mt-[3cqmin]" delay={0.3}>de estudo na Tutory em {d.ano}.</Sub>
        </div>
      }
      aside={
        <Rise delay={0.5}>
          <div className="flex items-baseline justify-between border-t border-[rgb(170_190_255/0.18)] pt-[2cqmin]">
            <Label>Isso equivale a</Label>
            <span className="text-[3.1cqmin] text-snow/65 tabular-nums">1 ▮ = 1 temporada</span>
          </div>
          {/* duas fileiras iguais que ocupam a largura toda: não quebra em 25 + 1, em qualquer tela */}
          <div className="mt-[2cqmin] grid gap-[0.9cqmin]" style={{ gridTemplateColumns: `repeat(${Math.ceil(n / 2)}, minmax(0, 1fr))` }}>
            {Array.from({ length: n }, (_, i) => (
              <i key={i} className="dot-in h-[4.4cqmin] rounded-[0.4cqmin] bg-[linear-gradient(180deg,#9DBBFF,#3B7BF5_60%,#5b4dff)]" style={d$(0.6 + i * 0.03)} />
            ))}
          </div>
          <p className="mt-[2cqmin] text-[3.2cqmin] font-semibold leading-[1.25] land:text-[2.6cqmin]">{d.equivalencia}</p>
        </Rise>
      }
    />
  );
}

/* ───────── 03 · SEQUÊNCIA — mapa de calor com legenda e anotação ───────── */
function Sequencia({ d }: ScreenProps) {
  const { dias, inicio } = d.maiorSequencia;
  const idx = calendarIndex();
  const showPercent = d.topPercentSequencia !== undefined && d.topPercentSequencia <= 30;
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Sua maior sequência<br />foram <Hl>{dias} dias seguidos.</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full self-center">
          <div data-hero className="grid gap-y-[0.9cqmin]">
            {MESES.map((m, mi) => (
              <div key={m} className="flex items-center gap-[0.5cqmin]">
                <span className="w-[6cqmin] shrink-0 text-[3.1cqmin] font-semibold tracking-[0.1em] text-snow/65 tabular-nums land:w-[4.6cqmin] land:text-[1.8cqmin]">{m}</span>
                {idx[mi].map((p, di) => {
                  if (p < 0) return <i key={di} className="aspect-square w-[1.6cqmin] shrink-0 land:w-[1.75cqmin]" />;
                  const streak = p >= inicio && p < inicio + dias;
                  const on = d.calendario[p];
                  return <i key={di} style={{ ["--d" as string]: `${0.4 + p * 0.004}s`, ["--s" as string]: `${(p - inicio) * 0.03}s` }} className={cn("aspect-square w-[1.6cqmin] shrink-0 rounded-[0.3cqmin] land:w-[1.75cqmin]", streak ? "streak bg-[#c9b8ff]" : on ? "dot-in bg-beam/80" : "bg-white/[0.06]")} />;
                })}
              </div>
            ))}
          </div>
          <div className="mt-[2cqmin] flex items-center justify-end gap-[0.6cqmin] text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">
            sem estudo <i className="size-[1.5cqmin] rounded-[0.3cqmin] bg-white/[0.06]" /><i className="size-[1.5cqmin] rounded-[0.3cqmin] bg-beam/80" /><i className="size-[1.5cqmin] rounded-[0.3cqmin] bg-[#c9b8ff]" /> sequência
          </div>
        </Rise>
      }
      aside={<Kpis delay={1.6} items={[["Dias estudados", d.diasEstudados, `de ${d.calendario.length} no ano`], ...(showPercent ? ([["Posição na turma", `Top ${d.topPercentSequencia}%`]] as [string, ReactNode][]) : []), ["Maior sequência", `${dias} dias`]]} />}
    />
  );
}

/* ───────── 04 · RITMO — colunas com eixo e anotação ───────── */
function Ritmo({ d }: ScreenProps) {
  const max = Math.max(...d.horasPorDiaSemana);
  return (
    <Screen
      copy={<><Overline>01 · Dedicação</Overline><Title>Você é da noite.<br /><Hl>{d.diaFavorito.nome} é o seu dia.</Hl></Title></>}
      visual={
        <div data-hero className="relative w-full self-center">
          <div className="relative flex h-[52cqmin] items-end gap-[1.6cqmin] border-b border-[rgb(170_190_255/0.3)] land:h-[40cqmin]">
            {[0.25, 0.5, 0.75].map((g) => (
              <span key={g} className="absolute inset-x-0 border-t border-dashed border-white/[0.07]" style={{ bottom: `${g * 100}%` }} />
            ))}
            {d.horasPorDiaSemana.map((v, i) => {
              const top = v === max;
              return (
                <div key={SEMANA[i]} className="relative flex h-full flex-1 flex-col items-center justify-end">
                  {top && (
                    <span className="rise absolute bottom-[calc(80%+2cqmin)] whitespace-nowrap text-[3.1cqmin] font-semibold text-[#c9b8ff] land:text-[1.8cqmin]" style={d$(1.1)}>
                      ↓ média {d.diaFavorito.media}
                    </span>
                  )}
                  <div className={cn("grow-y w-[70%] rounded-t-[0.6cqmin]", top ? "bg-[linear-gradient(180deg,#c9b8ff,#3B7BF5)]" : "bg-[rgb(127_168_255/0.28)]")} style={{ height: `${(v / max) * 80}%`, ["--d" as string]: `${0.4 + i * 0.07}s` }} />
                </div>
              );
            })}
          </div>
          <div className="mt-[1.4cqmin] flex gap-[1.6cqmin]">
            {SEMANA.map((s) => (
              <span key={s} className="flex-1 text-center text-[3.1cqmin] font-semibold tracking-[0.08em] text-snow/65 land:text-[1.8cqmin]">{s}</span>
            ))}
          </div>
        </div>
      }
      aside={<Kpis items={[["Horário favorito", d.horarioFavorito.inicio, `até ${d.horarioFavorito.fim}`], ["Dia mais forte", d.diaFavorito.nome, `média de ${d.diaFavorito.media}`]]} />}
    />
  );
}

/* ───────── 06 · AULAS — tabela ───────── */
function Aulas({ d }: ScreenProps) {
  return (
    <Screen
      copy={
        <>
          <Overline>02 · Conteúdo</Overline>
          <div className="mt-[2cqmin] flex items-end gap-[3cqmin] land:block">
            <span data-hero className="inline-block"><Num3D value={d.aulas} className="text-[20cqmin] land:text-[16cqmin]" /></span>
            <Title className="mt-0 mb-[2cqmin] land:mt-[2cqmin]">aulas<br />assistidas</Title>
          </div>
        </>
      }
      visual={
        <div className="w-full self-center">
          <div className="grid grid-cols-[1fr_auto] border-b border-[rgb(170_190_255/0.3)] pb-[1.4cqmin] text-[3.1cqmin] font-semibold uppercase tracking-[0.16em] text-[rgb(170_190_255/0.7)] land:text-[1.8cqmin]">
            <span>Curso em destaque</span><span>Aulas</span>
          </div>
          {d.cursosDestaque.slice(0, 4).map((c, i) => {
            const n = parseInt(c.detalhe.match(/(\d+)\s*aulas/)?.[1] ?? "0", 10);
            return (
              <Rise key={c.nome} delay={0.35 + i * 0.1} className="grid grid-cols-[1fr_auto] items-center gap-[3cqmin] border-b border-white/[0.08] py-[2.2cqmin] land:py-[1.6cqmin]">
                <div className="min-w-0">
                  <p className="truncate text-[3.2cqmin] font-semibold land:text-[2.6cqmin]">{c.nome}</p>
                  <p className="mt-[0.4cqmin] truncate text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">{c.detalhe.split("·")[0]}</p>
                </div>
                <div className="flex items-center gap-[2cqmin]">
                  <span className="hidden h-[0.6cqmin] w-[14cqmin] overflow-hidden rounded-full bg-white/10 land:block"><span className="grow-x block h-full bg-[linear-gradient(90deg,#3B7BF5,#c9b8ff)]" style={{ width: `${Math.min(100, n * 2.2)}%`, ["--d" as string]: `${0.6 + i * 0.1}s` }} /></span>
                  <span className="w-[6cqmin] text-right text-[3.4cqmin] font-semibold tabular-nums land:w-[4cqmin] land:text-[2.6cqmin]">{n || "—"}</span>
                </div>
              </Rise>
            );
          })}
        </div>
      }
    />
  );
}

/* ───────── 07 · TEMPO POR MATÉRIA — barra 100% empilhada + legenda ───────── */
function TempoMateria({ d }: ScreenProps) {
  const top = d.tempoPorMateria.slice(0, 3);
  const total = top.reduce((a, m) => a + m.horas, 0);
  const cores = ["#9DBBFF", "#3B7BF5", "#6a5cff"];
  return (
    <Screen
      copy={<><Overline>02 · Conteúdo</Overline><Title>Onde você mais<br /><Hl>investiu seu tempo</Hl></Title></>}
      visual={
        <div data-hero className="w-full self-center">
          <Rise delay={0.2} className="flex h-[12cqmin] w-full gap-[0.5cqmin] overflow-hidden rounded-[1cqmin] land:h-[10cqmin]">
            {top.map((m, i) => (
              <div key={m.materia} className="grow-x flex items-end p-[1.4cqmin]" style={{ width: `${(m.horas / total) * 100}%`, background: cores[i], ["--d" as string]: `${0.4 + i * 0.15}s` }}>
                <span className="text-[3.1cqmin] font-bold text-abyss tabular-nums land:text-[1.8cqmin]">{Math.round((m.horas / total) * 100)}%</span>
              </div>
            ))}
          </Rise>
          <div className="mt-[3cqmin]">
            {top.map((m, i) => (
              <Rise key={m.materia} delay={0.6 + i * 0.1} className="flex items-center gap-[2.4cqmin] border-b border-white/[0.08] py-[2cqmin]">
                <i className="size-[2cqmin] shrink-0 rounded-[0.4cqmin]" style={{ background: cores[i] }} />
                <span className="min-w-0 flex-1 truncate text-[3.4cqmin] land:text-[2.2cqmin]">{m.materia}</span>
                <span className="text-[3.6cqmin] font-semibold tabular-nums land:text-[2.6cqmin]">{m.horas}h</span>
              </Rise>
            ))}
          </div>
          <Fonte>Top 3 matérias · {total}h somadas</Fonte>
        </div>
      }
    />
  );
}

/* ───────── 09 · EVOLUÇÃO — linha com eixo de meses e anotação ───────── */
function Evolucao({ d }: ScreenProps) {
  const pts = d.acertoMensal;
  const W = 780,
    H = 560;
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
        <Rise delay={0.15} className="w-full self-center">
          <svg viewBox={`-50 -60 ${W + 90} ${H + 110}`} className="w-full overflow-visible" data-hero>
            <defs>
              <linearGradient id="dk-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a5cff" stopOpacity=".35" /><stop offset="1" stopColor="#3B7BF5" stopOpacity="0" /></linearGradient>
              <linearGradient id="dk-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3B7BF5" /><stop offset="1" stopColor="#c9b8ff" /></linearGradient>
            </defs>
            {[0, 0.5, 1].map((g) => (
              <g key={g}>
                <line x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgb(170 190 255 / .14)" strokeWidth="1.5" />
                <text x="-14" y={H * g + 6} textAnchor="end" className="fill-[rgb(170_190_255/0.6)] text-[18px]">{Math.round(hi - g * (hi - lo))}%</text>
              </g>
            ))}
            <path d={`${path} L${W},${H} L0,${H} Z`} fill="url(#dk-area)" />
            <path d={path} pathLength={1} className="draw" fill="none" stroke="url(#dk-line)" strokeWidth="5" strokeLinejoin="round" />
            {xy.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i === xy.length - 1 ? 10 : 5} fill={i === xy.length - 1 ? "#fff" : "#9DBBFF"} />
            ))}
            {MESES.map((m, i) => (
              <text key={m} x={(i * W) / 11} y={H + 38} textAnchor="middle" className="fill-[rgb(253_253_254/0.4)] text-[17px] font-semibold">{m[0]}</text>
            ))}
            <g className="animate-[pop_.5s_ease-out_1.8s_both]" style={{ transformOrigin: `${ex}px ${ey}px`, transformBox: "view-box" }}>
              <line x1={ex} x2={ex} y1={ey - 14} y2={ey - 46} stroke="#c9b8ff" strokeWidth="2" />
              <rect x={ex - 150} y={ey - 98} width="150" height="52" rx="8" fill="#c9b8ff" />
              <text x={ex - 75} y={ey - 64} textAnchor="middle" className="fill-[#03040f] text-[22px] font-bold">Dez · {dez}%</text>
            </g>
          </svg>
          <Fonte>Taxa de acerto mensal nas questões resolvidas · Jan {jan}% → Dez {dez}%</Fonte>
        </Rise>
      }
    />
  );
}

/* ───────── 10 · SEGUNDO CÉREBRO — cérebro com rótulos de anotação ───────── */
function SegundoCerebro({ d }: ScreenProps) {
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Seu segundo cérebro<br /><Hl>trabalhou junto</Hl></Title></>}
      visual={
        <div className="relative grid w-full place-items-center">
          <div data-hero className="relative grid aspect-square w-[min(66cqmin,max(30cqmin,calc(100cqh-118cqmin)),100%)] place-items-center land:w-[50cqmin]">
            <span aria-hidden className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgb(59_123_245/0.5),rgb(123_60_255/0.2)_60%,transparent)] blur-[4cqmin]" />
            <img decoding="async" src={ASSET("brain_glass_spin.webp")} alt="" aria-hidden className="hero-3d brain-float relative w-[88%] max-w-none" />
          </div>
        </div>
      }
      aside={<Kpis delay={0.6} items={[["Flashcards", fmt(d.flashcards), "revisões feitas no ano"], ["Revisão favorita", d.revisaoFavorita, "o dia em que você mais revisou"]]} />}
    />
  );
}

/* ───────── 11 · REDAÇÕES — medidor semicircular ───────── */
function Redacoes({ d }: ScreenProps) {
  const r = d.redacoes!;
  const pct = r.melhorNota / 1000;
  const a = Math.PI * (1 - pct);
  return (
    <Screen
      copy={<><Overline>03 · Prática</Overline><Title>Sua melhor redação</Title></>}
      visual={
        <Rise delay={0.15} className="w-full self-center text-center">
          <div data-hero className="relative mx-auto w-[min(72cqmin,100%)] land:w-[54cqmin]">
            <svg viewBox="-12 -12 224 124" className="w-full overflow-visible">
              <path d="M0,100 A100,100 0 0,1 200,100" fill="none" stroke="rgb(170 190 255 / .14)" strokeWidth="14" strokeLinecap="round" />
              <path d="M0,100 A100,100 0 0,1 200,100" pathLength={1} fill="none" stroke="url(#dk-gauge)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${pct} 1`} className="gauge" />
              <defs><linearGradient id="dk-gauge"><stop offset="0" stopColor="#3B7BF5" /><stop offset="1" stopColor="#c9b8ff" /></linearGradient></defs>
              <circle cx={100 + 100 * Math.cos(a)} cy={100 - 100 * Math.sin(a)} r="7" fill="#fff" />
              <text x="0" y="122" textAnchor="middle" className="fill-[rgb(170_190_255/0.6)] text-[9px]">0</text>
              <text x="200" y="122" textAnchor="middle" className="fill-[rgb(170_190_255/0.6)] text-[9px]">1000</text>
            </svg>
            <div className="absolute inset-x-0 bottom-0"><Num3D value={r.melhorNota} className="text-[20cqmin] land:text-[13cqmin]" /></div>
          </div>
          {r.top10 && <p className="mt-[2cqmin] text-[3.1cqmin] font-semibold uppercase tracking-[0.18em] text-[#c9b8ff] land:text-[1.8cqmin]">Top 10% da turma</p>}
          <p className="mx-auto mt-[3cqmin] max-w-[70cqmin] text-[3.6cqmin] font-semibold leading-[1.25] text-balance land:text-[2.6cqmin]">“{r.tema}”</p>
        </Rise>
      }
      aside={<Kpis delay={0.8} items={[["Entregues", r.entregues], ["Média", r.media]]} />}
    />
  );
}

/* ───────── 12 · MATÉRIA QUE MAIS EVOLUIU — slope chart ───────── */
function MateriaEvoluiu({ d }: ScreenProps) {
  const m = d.materiaQueEvoluiu;
  const y = (v: number) => 200 - v * 2;
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>A matéria que<br /><Hl>você domou</Hl></Title></>}
      visual={
        <Rise delay={0.15} className="w-full self-center">
          <Label>{m.materia}</Label>
          <svg viewBox="-70 -20 440 250" className="mt-[2cqmin] w-full overflow-visible land:w-[90%]" data-hero>
            <line x1="0" x2="0" y1="0" y2="200" stroke="rgb(170 190 255 / .2)" strokeWidth="1.5" />
            <line x1="300" x2="300" y1="0" y2="200" stroke="rgb(170 190 255 / .2)" strokeWidth="1.5" />
            <line x1="0" x2="300" y1={y(m.de)} y2={y(m.para)} pathLength={1} className="draw" stroke="url(#dk-slope)" strokeWidth="5" />
            <defs><linearGradient id="dk-slope"><stop offset="0" stopColor="#3B7BF5" /><stop offset="1" stopColor="#c9b8ff" /></linearGradient></defs>
            <circle cx="0" cy={y(m.de)} r="9" fill="#3B7BF5" />
            <circle cx="300" cy={y(m.para)} r="11" fill="#fff" />
            <text x="-18" y={y(m.de) + 8} textAnchor="end" className="fill-[rgb(253_253_254/0.55)] text-[26px] font-semibold">{m.de}%</text>
            <text x="318" y={y(m.para) + 12} className="fill-white text-[38px] font-semibold">{m.para}%</text>
            <text x="0" y="232" textAnchor="middle" className="fill-[rgb(170_190_255/0.6)] text-[15px] font-semibold">JAN</text>
            <text x="300" y="232" textAnchor="middle" className="fill-[rgb(170_190_255/0.6)] text-[15px] font-semibold">DEZ</text>
          </svg>
        </Rise>
      }
      aside={<Kpis items={[["Evolução", `+${m.para - m.de} p.p.`, "de ponto fraco a ponto forte"]]} />}
    />
  );
}

/* ───────── 13 · PROGRESSO — anel + barras de meta ───────── */
function ProgressoGeral({ d }: ScreenProps) {
  const p = d.progresso;
  const itens: [string, number][] = [["Metas", p.metas], ["Módulos", p.modulos], ["Simulados", p.simulados]];
  const max = Math.max(...itens.map((i) => i[1]));
  return (
    <Screen
      copy={<><Overline>04 · Resultado</Overline><Title>Seu progresso geral</Title></>}
      visual={
        <div className="flex w-full items-center gap-[5cqmin] self-center">
          <div data-hero className="relative aspect-square w-[44cqmin] shrink-0 land:w-[36cqmin]">
            <Ring pct={p.cronograma / 100} id="rp2" stroke={30} track="rgb(170 190 255 / .12)" />
            <div className="absolute inset-0 grid place-content-center text-center">
              <Num3D value={p.cronograma} suffix="%" className="text-[12cqmin] land:text-[8cqmin]" />
              <span className="mt-[1cqmin] text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">do cronograma</span>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-[3cqmin]">
            {itens.map(([l, v], i) => (
              <Rise key={l} delay={0.4 + i * 0.1}>
                <div className="flex items-baseline justify-between"><Label>{l}</Label><span className="text-[4cqmin] font-semibold tabular-nums land:text-[3cqmin]">{v}</span></div>
                <div className="mt-[1cqmin] h-[0.8cqmin] rounded-full bg-white/10"><div className="grow-x h-full rounded-full bg-[linear-gradient(90deg,#3B7BF5,#c9b8ff)]" style={{ width: `${(v / max) * 100}%`, ["--d" as string]: `${0.6 + i * 0.1}s` }} /></div>
              </Rise>
            ))}
          </div>
        </div>
      }
    />
  );
}

/* ───────── 14 · PERFIL — "A Esmeralda Constante": esmeralda de vidro girando como um totem ───────── */
function Perfil({ d }: ScreenProps) {
  const nome = perfilNome(d, 2);
  return (
    <Screen
      copy={
        <div>
          <Sub>Seu perfil de estudante é</Sub>
          <h1 className="t-display mt-[1.4cqmin] text-[9.6cqmin] land:text-[6.6cqmin]">
            {nome.split(" ").map((w, i) => (
              <span key={i} className={cn("rise inline-block pr-[0.24em]", i === 1 && "gem-text")} style={d$(0.2 + i * 0.14)}>{w}</span>
            ))}
          </h1>
        </div>
      }
      visual={
        <div className="relative grid w-full place-items-center">
          <span aria-hidden className="absolute bottom-[6%] h-[10%] w-[46%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(61_255_160/0.55),transparent)] blur-[1.4cqmin]" />
          <span aria-hidden className="absolute size-[62%] rounded-full bg-[radial-gradient(closest-side,rgb(61_255_160/0.22),rgb(123_60_255/0.2)_55%,transparent)] blur-[3cqmin]" />
          <img decoding="async" src={ASSET("emerald_spin.webp")} alt="" aria-hidden data-hero className="hero-3d relative w-[min(58cqmin,calc(100cqh-118cqmin))] min-w-[32cqmin] max-w-none drop-shadow-[0_0_4cqmin_rgb(61_255_160/0.35)] land:w-[40cqmin]" />
        </div>
      }
      aside={
        <ol className="grid grid-cols-3 gap-[3cqmin]">
          {d.perfil.tracos.map((t, i) => (
            <Rise key={i} delay={0.8 + i * 0.12} className="border-t border-[rgb(61_255_160/0.5)] pt-[1.6cqmin]">
              <span className="text-[3.1cqmin] font-semibold text-[#6dffb8] tabular-nums land:text-[1.8cqmin]">0{i + 1}</span>
              <p className="mt-[0.8cqmin] text-[3.1cqmin] leading-[1.3] land:text-[2.2cqmin]">{t}</p>
            </Rise>
          ))}
        </ol>
      }
    />
  );
}

/* ───────── 15 · VÍDEO — janela de player com capítulos ───────── */
function VideoMentor({ d }: ScreenProps) {
  const [playing, setPlaying] = useState(false);
  return (
    <Screen
      copy={<><Overline>Fechamento</Overline><Title>{d.aluno.nome}, seu mentor tem<br /><Hl>um recado para você.</Hl></Title></>}
      visual={
        <Rise delay={0.2} className="mx-auto w-full max-w-[calc((100cqh-84cqmin)*0.8)] self-center wide:max-w-none">
          <div data-hero className="overflow-hidden rounded-[1.4cqmin] shadow-[inset_0_0_0_1px_rgb(170_190_255/0.2),0_3cqmin_8cqmin_-2cqmin_rgb(0_0_10/0.9)]">
            <div className="flex items-center gap-[1cqmin] border-b border-white/10 bg-white/[0.04] px-[2.4cqmin] py-[1.6cqmin]">
              {[0, 1, 2].map((i) => <i key={i} className="size-[1.4cqmin] rounded-full bg-white/20" />)}
              <span className="ml-[2cqmin] text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">recado-do-mentor.mp4</span>
            </div>
            <div className="relative aspect-[4/5] bg-[radial-gradient(80%_70%_at_70%_30%,rgb(96_72_255/0.55),rgb(0_64_200/0.35)_45%,#03040f_85%)] wide:aspect-video">
              {playing && d.mentor.videoUrl ? (
                <video src={d.mentor.videoUrl} className="size-full object-cover" autoPlay controls playsInline />
              ) : (
                <>
                  <button type="button" aria-label="Assistir ao recado do mentor" onClick={() => setPlaying(true)} className="absolute left-1/2 top-1/2 grid size-[16cqmin] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-snow text-abyss shadow-[0_0_6cqmin_rgb(201_184_255/0.6)] transition-transform duration-150 ease-out active:scale-[0.96] land:size-[11cqmin]">
                    <Play className="ml-[0.8cqmin] size-[5.4cqmin] fill-current land:size-[3.8cqmin]" />
                  </button>
                  {playing && !d.mentor.videoUrl && <p className="absolute inset-x-0 top-[68%] text-center text-[3.1cqmin] text-snow/80">Vídeo ainda não cadastrado para esta turma.</p>}
                </>
              )}
            </div>
            <div className="flex items-center gap-[2.4cqmin] px-[2.4cqmin] py-[2cqmin]">
              <span className="relative size-[7cqmin] shrink-0 rounded-full bg-[conic-gradient(#c9b8ff,#3B7BF5,#c9b8ff)] p-[0.4cqmin] land:size-[5cqmin]">
                <span className="block size-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#D0DDEF,#3B7BF5_50%,#0A1A3A)]" />
                <span className="absolute bottom-0 right-0 size-[1.8cqmin] rounded-full border-[0.3cqmin] border-[#03040f] bg-[#7dffb2]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[3.4cqmin] font-semibold leading-tight land:text-[2.2cqmin]">{d.mentor.nome}</p>
                <p className="text-[3.1cqmin] text-snow/65 land:text-[1.8cqmin]">{d.mentor.mentoria}</p>
              </div>
              <span className="text-[3.1cqmin] text-snow/65 tabular-nums land:text-[1.8cqmin]">0:00 / {d.mentor.duracao}</span>
            </div>
            <div className="relative mx-[2.4cqmin] mb-[2cqmin] h-[0.5cqmin] rounded-full bg-white/10">
              {[0.2, 0.55, 0.8].map((c) => <i key={c} className="absolute top-0 h-full w-[0.4cqmin] bg-[#03040f]" style={{ left: `${c * 100}%` }} />)}
            </div>
          </div>
        </Rise>
      }
    />
  );
}

/* ───────── 16 · CARTÃO — relatório anual: título, trajetória, gráfico com pulsos perto dos números ───────── */
function CartaoFinal({ d, next }: ScreenProps) {
  const { msg, setMsg, share } = useShare(d);
  const stats = cardStats(d);
  return (
    <Screen
      layout="center"
      copy={null}
      visual={
        <Rise delay={0.1} className="w-[min(80cqmin,calc(100cqh*0.8-58cqmin))] land:w-[min(46cqmin,calc(100cqh*0.8-30cqmin))]">
          <div id="cartao-compartilhavel" data-hero className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.6cqmin] bg-[radial-gradient(90%_60%_at_80%_55%,rgb(61_255_160/0.12),transparent_60%),linear-gradient(160deg,#120a33,#07051a_55%,#130b33)] text-left shadow-[inset_0_0_0_1px_rgb(214_190_255/0.2),0_3cqmin_9cqmin_-2cqmin_rgb(0_0_10/0.9)] [container-type:inline-size]">
            <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-[rgb(214_190_255/0.16)] px-[6cqw] py-[4cqw]">
              <Image src={logoBranco} alt="Tutory" className="h-[3.6cqw] w-auto" />
              <span className="text-[2.2cqw] font-semibold uppercase tracking-[0.2em] text-[rgb(214_190_255/0.7)]">Annual report · {d.ano}</span>
            </div>
            <div className="absolute left-[6cqw] right-[6cqw] top-[17cqw]">
              <span className="text-[2.3cqw] font-semibold uppercase tracking-[0.2em] text-[#6dffb8]">Student profile</span>
              <h3 className="mt-[1.6cqw] text-[8.6cqw] font-extrabold leading-[1.06] tracking-[-0.035em]">{perfilNomeEn(d, 2)}</h3>
              <p className="mt-[2.6cqw] w-[58cqw] text-[3.3cqw] leading-[1.4] text-snow/75">{trajetoriaEn(d)}</p>
            </div>
            {/* esmeralda em evidência, à direita, no meio do cartão */}
            <span aria-hidden className="absolute right-[2cqw] top-[44cqw] size-[34cqw] rounded-full bg-[radial-gradient(closest-side,rgb(61_255_160/0.35),transparent)] blur-[3cqw]" />
            <img decoding="async" src={ASSET("emerald_spin.webp")} alt="" aria-hidden className="absolute right-[0cqw] top-[38cqw] w-[38cqw] max-w-none" />
            {/* gráfico com pulsos, colado aos números */}
            <RidgePeaks className="absolute inset-x-0 bottom-[25cqw] h-[22cqw] w-full" peak={0.6} layers={3} intensity={0.8} markers={1} amp={0.7} spread={1.5} wave={1} />
            <div className="absolute inset-x-[6cqw] bottom-[10cqw] grid grid-cols-4 border-t border-[rgb(214_190_255/0.18)]">
              {stats.map(([v, pre, suf, l], i) => (
                <div key={l} className={cn("pt-[2.6cqw]", i && "border-l border-[rgb(214_190_255/0.18)] pl-[2.4cqw]")}>
                  <div className="font-[family-name:var(--font-unbounded)] text-[5.6cqw] font-semibold leading-none tracking-[-0.04em] tabular-nums">{pre}<Tick v={en.format(v)} /><span className="text-[3cqw] text-snow/60">{suf}</span></div>
                  <div className="mt-[1.6cqw] text-[1.9cqw] font-semibold uppercase tracking-[0.14em] text-snow/55">{l}</div>
                </div>
              ))}
            </div>
            <div className="absolute inset-x-[6cqw] bottom-[4cqw] flex justify-between text-[2cqw] font-semibold uppercase tracking-[0.2em] text-snow/40">
              <span>tutory.com.br</span><span>#MyTutory{d.ano}</span>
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

/* ───────── 17 · SELO — medalha girando 360°, render mais nítido ───────── */
function Selo({ d }: ScreenProps) {
  return (
    <Screen
      layout="center"
      copy={<Overline>Conquista desbloqueada</Overline>}
      visual={
        <div data-hero className="relative grid aspect-square w-[min(66cqmin,100%)] place-items-center land:w-[44cqmin]">
          <span aria-hidden className="absolute inset-[14%] rounded-full bg-[radial-gradient(closest-side,rgb(123_60_255/0.45),rgb(59_123_245/0.2)_60%,transparent)] blur-[5cqmin]" />
          <span aria-hidden className="holo-ring absolute bottom-[2%] left-1/2 h-[12%] w-[60%] -translate-x-1/2" />
          <img decoding="async" src={ASSET("medal_spin.webp")} alt="" aria-hidden className="hero-3d relative w-[96%] max-w-none" />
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

/* ───────── 18 · META — lista com fios, índice numérico ───────── */
function Meta({ d }: ScreenProps) {
  const [sel, setSel] = useState(0);
  const [ok, setOk] = useState(false);
  return (
    <Screen
      copy={<><Overline>{d.ano + 1} começa agora</Overline><Title>Qual é a sua meta<br /><Hl>para o próximo ano?</Hl></Title></>}
      visual={
        <div data-hero className="w-full self-center border-t border-[rgb(170_190_255/0.18)]" role="radiogroup" aria-label="Meta">
          {d.metasSugeridas.map((m, i) => (
            <Rise key={m} delay={0.2 + i * 0.08}>
              <button
                type="button"
                role="radio"
                aria-checked={sel === i}
                onClick={() => !ok && setSel(i)}
                className={cn("group flex w-full items-center gap-[3cqmin] border-b border-[rgb(170_190_255/0.18)] py-[2.8cqmin] text-left transition-[padding,color] duration-150 ease-out land:py-[2.2cqmin]", sel === i ? "pl-[1.6cqmin] text-snow" : "text-snow/60 hover:text-snow")}
              >
                <span className={cn("w-[5cqmin] text-[3.1cqmin] font-semibold tabular-nums land:text-[1.8cqmin]", sel === i ? "text-[#c9b8ff]" : "text-snow/65")}>0{i + 1}</span>
                <span className="flex-1 text-[3.6cqmin] font-semibold tracking-[-0.02em] land:text-[2.6cqmin]">{m}</span>
                <span className={cn("grid size-[4cqmin] place-items-center rounded-full transition-colors land:size-[3cqmin]", sel === i ? "bg-[#c9b8ff] text-[#03040f]" : "shadow-[inset_0_0_0_1px_rgb(170_190_255/0.3)]")}>
                  {sel === i && <Check className="size-[2.4cqmin]" strokeWidth={3} />}
                </span>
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

export const DECK: Record<string, (p: ScreenProps) => ReactNode> = {
  horas: Horas,
  sequencia: Sequencia,
  ritmo: Ritmo,
  aulas: Aulas,
  "tempo-materia": TempoMateria,
  evolucao: Evolucao,
  "segundo-cerebro": SegundoCerebro,
  redacoes: Redacoes,
  "materia-evoluiu": MateriaEvoluiu,
  progresso: ProgressoGeral,
  perfil: Perfil,
  "video-mentor": VideoMentor,
  cartao: CartaoFinal,
  selo: Selo,
  meta: Meta,
};
