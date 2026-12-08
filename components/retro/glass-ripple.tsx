"use client";

/**
 * Efeito do botão iniciar: uma onda de vidro fosco nasce do botão e cobre a tela,
 * com dois anéis finos de luz e um brilho azul suave. Leve, fluido e "clean".
 */
export function GlassRipple({ x, y }: { x: number; y: number }) {
  const at = { left: x, top: y };
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {/* brilho azul suave */}
      <span className="ripple ripple-bloom" style={at} />
      {/* lâmina de vidro que se expande */}
      <span className="ripple ripple-glass" style={at} />
      {/* anéis de luz */}
      <span className="ripple ripple-ring" style={at} />
      <span className="ripple ripple-ring" style={{ ...at, ["--d" as string]: "0.14s", ["--o" as string]: 0.45 }} />
    </div>
  );
}
