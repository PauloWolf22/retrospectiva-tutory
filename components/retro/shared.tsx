"use client";

import { useState, type ReactNode } from "react";

import type { RetroData } from "@/lib/types";
import { useTickText } from "@/lib/use-count-up";
import { cn } from "@/lib/utils";

/** Peças comuns às variações de tela dos modelos 2 e 3. */
export const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
export const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const SEMANA = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];
export const ASSET = (name: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/3d/${name}`;
export const d$ = (s: number) => ({ ["--d" as string]: `${s}s` });
export const en = new Intl.NumberFormat("en-US");

/** compartilhar o cartão (Web Share API, ou copia o texto) */
export function useShare(d: RetroData) {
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
  return { msg, setMsg, share };
}

export function cardStats(d: RetroData): [number, string, string, string][] {
  const ganho = d.acertoMensal[d.acertoMensal.length - 1] - d.acertoMensal[0];
  return [
    [d.horasEstudo, "", "h", "Study hours"],
    [d.maiorSequencia.dias, "", "", "Day streak"],
    [d.aulas, "", "", "Classes"],
    [ganho, "+", " pts", "Accuracy gain"],
  ];
}

/** índices do calendário: [mês][dia] → posição no ano (ou -1) */
export function calendarIndex() {
  let k = 0;
  return MESES.map((_, mi) => Array.from({ length: 31 }, (_, di) => (di < DIAS_MES[mi] ? k++ : -1)));
}

/** texto girando em círculo (carimbo) */
export function CircleText({ text, className, children, id }: { text: string; className?: string; children?: ReactNode; id: string }) {
  return (
    <div className={cn("relative grid place-items-center", className)}>
      <svg viewBox="0 0 200 200" className="circle-spin absolute inset-0 size-full overflow-visible" aria-hidden>
        <defs>
          <path id={id} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <text className="fill-current text-[17px] font-bold uppercase">
          <textPath href={`#${id}`} textLength={496} lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/** código de barras decorativo, determinístico a partir de um texto */
export function Barcode({ seed, className }: { seed: string; className?: string }) {
  let h = 2166136261;
  const bars: number[] = [];
  for (let i = 0; i < 46; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619) >>> 0;
    bars.push(1 + (h % 4));
  }
  let x = 0;
  return (
    <svg viewBox="0 0 160 40" preserveAspectRatio="none" className={className} aria-hidden>
      {bars.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w * 0.9} height="40" fill="currentColor" /> : null;
        x += w * 0.9 + 0.9;
        return r;
      })}
    </svg>
  );
}

/** valor que conta como cronômetro (números dentro de texto) */
export function Tick({ v }: { v: ReactNode }) {
  const isText = typeof v === "string" || typeof v === "number";
  const t = useTickText(isText ? String(v) : "");
  return <>{isText ? t : v}</>;
}

/** nome do perfil por modelo: 1 coruja · 2 esmeralda · 3 soldado (patente) */
export function perfilNome(d: RetroData, model: number) {
  if (model === 2) return d.perfil.nome.replace(/Coruja/i, "Esmeralda");
  if (model === 3) return d.perfil.nome.replace(/^A Coruja/i, "O Soldado").replace(/Coruja/i, "Soldado");
  return d.perfil.nome;
}
export function perfilNomeEn(d: RetroData, model: number) {
  if (model === 2) return d.perfil.nomeEn.replace(/Owl/i, "Emerald");
  if (model === 3) return d.perfil.nomeEn.replace(/Owl/i, "Soldier");
  return d.perfil.nomeEn;
}
/** frase de trajetória para o cartão (em inglês, como o cartão) */
export function trajetoriaEn(d: RetroData) {
  const ganho = d.acertoMensal[d.acertoMensal.length - 1] - d.acertoMensal[0];
  return `${d.aluno.nome} studied on ${d.diasEstudados} days of ${d.ano}, held a ${d.maiorSequencia.dias}-day streak and raised ${d.aluno.genero === "f" ? "her" : "his"} accuracy by ${ganho} points. Consistency built this year.`;
}
