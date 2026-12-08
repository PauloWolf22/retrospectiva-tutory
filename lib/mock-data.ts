import type { RetroData } from "./types";

/**
 * DADOS DE EXEMPLO — apenas para layout.
 * Nenhum número aqui é real. Substituir pela API.
 */

// Calendário determinístico: ~60% dos dias estudados + sequência de 47 dias a partir de 19/jul.
function gerarCalendario(seed: number, inicioSeq: number, diasSeq: number) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: 365 }, (_, i) => (i >= inicioSeq && i < inicioSeq + diasSeq) || rnd() < 0.55);
}

const INICIO_SEQ = 199;

export const exemploCompleto: RetroData = {
  ano: 2026,
  aluno: { nome: "Ana", genero: "f" },
  mentor: { nome: "Prof. Nome do Mentor", mentoria: "Mentoria Exemplo", duracao: "0:58" },

  horasEstudo: 312,
  equivalencia: "26 temporadas inteiras de série maratonadas",
  diasEstudados: 214,
  calendario: gerarCalendario(7, INICIO_SEQ, 47),
  maiorSequencia: { dias: 47, inicio: INICIO_SEQ },
  topPercentSequencia: 15,
  horarioFavorito: { inicio: "22h", fim: "meia-noite" },
  diaFavorito: { nome: "Terça", media: "1h48" },
  horasPorDiaSemana: [62, 100, 71, 66, 40, 28, 55],
  recorde: { data: "14 de agosto", duracao: "6h12" },

  aulas: 186,
  cursosDestaque: [
    { nome: "Direito Constitucional", detalhe: "Módulo completo · 42 aulas" },
    { nome: "Língua Portuguesa", detalhe: "Interpretação de textos · 38 aulas" },
    { nome: "Raciocínio Lógico", detalhe: "Lógica proposicional · 27 aulas" },
    { nome: "Direito Administrativo", detalhe: "Atos administrativos · 21 aulas" },
  ],
  tempoPorMateria: [
    { materia: "Direito Constitucional", horas: 96 },
    { materia: "Língua Portuguesa", horas: 74 },
    { materia: "Raciocínio Lógico", horas: 51 },
  ],

  questoes: { total: 1800, acertos: 1240 },
  acertoMensal: [52, 55, 54, 58, 61, 60, 64, 66, 68, 70, 72, 74],
  flashcards: 2430,
  revisaoFavorita: "Domingo",
  redacoes: {
    melhorNota: 920,
    tema: "Os desafios da educação digital no Brasil",
    entregues: 18,
    media: 780,
    top10: true,
  },

  materiaQueEvoluiu: { materia: "Língua Portuguesa", de: 41, para: 72 },
  progresso: { cronograma: 78, metas: 64, modulos: 23, simulados: 11 },
  perfil: {
    nome: "A Coruja Constante",
    nomeEn: "The Steady Owl",
    tracos: [
      "Estuda à noite, quando o mundo silencia.",
      "Não falha: 214 dias de estudo no ano.",
      "Só 12% da turma tem esse perfil.",
    ],
  },
  metasSugeridas: ["Ser aprovado em 2027", "Estudar 400 horas", "60 dias seguidos", "Subir 10 pontos no acerto"],
};

/** Aluno com pouca atividade → versão curta. */
export const exemploCurto: RetroData = {
  ...exemploCompleto,
  aluno: { nome: "Bruno", genero: "m" },
  horasEstudo: 9,
  equivalencia: "uma temporada curta de série",
  diasEstudados: 5,
  calendario: Array.from({ length: 365 }, (_, i) => [300, 301, 302, 320, 333].includes(i)),
  maiorSequencia: { dias: 3, inicio: 300 },
  topPercentSequencia: undefined,
  recorde: { data: "27 de outubro", duracao: "2h40" },
  redacoes: undefined,
};
