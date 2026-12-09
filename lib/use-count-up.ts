"use client";

import { useEffect, useState } from "react";

/** Anima de 0 até `target` (ease-out). Respeita prefers-reduced-motion. */
export function useCountUp(target: number, duration = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

/**
 * Contagem tipo cronômetro para textos com números ("6h12", "22h", "+31 p.p.").
 * Cada número do texto sobe de 0 até o valor final, mantendo o resto do texto.
 */
export function useTickText(text: string, duration = 1400) {
  const parts = text.split(/(\d+)/);
  const nums = parts.map((p) => (/^\d+$/.test(p) ? parseInt(p, 10) : null));
  const [t, setT] = useState(0);
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      setT(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, duration]);
  return parts
    .map((p, i) => {
      const n = nums[i];
      if (n === null) return p;
      const v = Math.round(n * t);
      return String(v).padStart(p.length, "0");
    })
    .join("");
}
