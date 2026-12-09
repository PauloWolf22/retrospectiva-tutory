import type { CSSProperties, ReactNode } from "react";

import { useModel } from "@/lib/model";
import { cn } from "@/lib/utils";


/**
 * Layout de cada tela.
 * - "split": retrato = texto em cima, visual no meio, extras embaixo;
 *            paisagem = texto + extras à esquerda, visual à direita.
 * - "center": tudo centralizado (capa, recorde, perfil, aprovado, selo).
 * O fundo animado e o cabeçalho ficam no player (persistem entre telas).
 */
export function Screen({
  layout = "split",
  copy,
  visual,
  aside,
  className,
}: {
  layout?: "split" | "center";
  copy: ReactNode;
  visual?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  if (layout === "center") {
    return (
      <div
        className={cn(
          "screen-c absolute inset-0 flex flex-col items-center justify-center gap-[5cqmin] px-[8.9cqmin] pt-[20cqmin] pb-[22cqmin] text-center",
          "land:gap-[3cqmin] land:pt-[13cqmin] land:pb-[11cqmin]",
          className
        )}
      >
        <div data-slot="copy">{copy}</div>
        {visual && (
          <div data-slot="visual" className="relative grid w-full place-items-center">
            {visual}
          </div>
        )}
        {aside && <div data-slot="aside">{aside}</div>}
      </div>
    );
  }
  return (
    <div
      className={cn(
        "screen-g absolute inset-0 grid px-[8.9cqmin] pt-[22cqmin] pb-[21cqmin]",
        "grid-cols-1 [grid-template-rows:auto_minmax(0,1fr)_auto] [grid-template-areas:'copy'_'visual'_'aside'] gap-y-[5cqmin]",
        "land:px-[8cqw] land:pt-[13cqmin] land:pb-[12cqmin] land:gap-x-[6cqw] land:gap-y-[4cqmin]",
        "land:[grid-template-columns:minmax(0,0.85fr)_minmax(0,1.15fr)] land:[grid-template-rows:1fr_auto_auto_1fr] land:[grid-template-areas:'._visual'_'copy_visual'_'aside_visual'_'._visual']",
        className
      )}
    >
      <div data-slot="copy" className="[grid-area:copy]">
        {copy}
      </div>
      <div data-slot="visual" className="relative grid min-h-0 place-items-center [grid-area:visual]">
        {visual}
      </div>
      {aside && (
        <div data-slot="aside" className="[grid-area:aside]">
          {aside}
        </div>
      )}
    </div>
  );
}

/** marcadores de capítulo ("01 · Dedicação", "Fechamento") saíram de todas as telas */
const CAPITULO = /^(\d{2}\s*·|Fechamento$)/;

export function Overline({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  if (typeof children === "string" && CAPITULO.test(children.trim())) return null;
  return (
    <p className={cn("t-over rise text-[3.1cqmin] font-semibold uppercase tracking-[0.22em] text-sky/90 tabular-nums land:text-[1.7cqmin]", className)} style={style}>
      {children}
    </p>
  );
}

export function Title({ children, className, delay = 0.08 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <h2
      className={cn("t-title rise mt-[2.4cqmin] text-[7cqmin] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance land:text-[6.2cqmin]", className)}
      style={{ ["--d" as string]: `${delay}s` }}
    >
      {children}
    </h2>
  );
}

/** destaque do título; `so3` = só vira destaque no modelo 3 (nos outros fica texto normal) */
export function Hl({ children, so3 = false }: { children: ReactNode; so3?: boolean }) {
  const model = useModel();
  if (so3 && model !== 3) return <>{children}</>;
  return <span className="t-hl font-light italic tracking-[-0.02em] text-sky">{children}</span>;
}

export function Sub({ children, className, delay = 0.16 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <p className={cn("t-sub rise text-[3.1cqmin] font-light leading-[1.5] text-snow/70 text-pretty land:text-[2.5cqmin]", className)} style={{ ["--d" as string]: `${delay}s` }}>
      {children}
    </p>
  );
}

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("t-label text-[3.1cqmin] font-semibold uppercase tracking-[0.16em] text-snow/65 tabular-nums land:text-[1.6cqmin]", className)}>{children}</div>;
}
