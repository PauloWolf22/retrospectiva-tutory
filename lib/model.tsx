"use client";

import { createContext, useContext } from "react";

/**
 * Modelos visuais da retrospectiva. A copy e a sequência são as mesmas; muda a estética.
 * 1 · Vidro   — vidro premium, rede neural, números 3D cromados (original)
 * 2 · Deck    — apresentação editorial de dados: grade, painéis finos, picos de luz, vidro iridescente
 * 3 · Pôster  — cartaz de evento: tipografia condensada gigante, cromo líquido, curvas de nível,
 *               transição com câmera avançando em zigue-zague
 */
export type Model = 1 | 2 | 3;

export const MODELOS: { id: Model; nome: string }[] = [
  { id: 1, nome: "Vidro" },
  { id: 2, nome: "Deck" },
  { id: 3, nome: "Pôster" },
];

export const ModelContext = createContext<Model>(1);
export const useModel = () => useContext(ModelContext);

export function parseModel(v: string | null | undefined): Model {
  const n = Number(v);
  return n === 2 || n === 3 ? n : 1;
}
