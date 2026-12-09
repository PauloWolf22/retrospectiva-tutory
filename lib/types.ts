/** Dados de um aluno para a retrospectiva. Hoje vêm de lib/mock-data.ts; depois, da API da Tutory Hub. */
export type RetroData = {
  ano: number;
  aluno: { nome: string; /** usado em "Aprovada." / "Aprovado." */ genero: "f" | "m" };
  mentor: { nome: string; mentoria: string; videoUrl?: string; duracao: string };

  /** Dedicação */
  horasEstudo: number;
  equivalencia: string; // ex.: "26 temporadas inteiras de série maratonadas"
  diasEstudados: number;
  /** 365/366 posições: true = estudou naquele dia */
  calendario: boolean[];
  maiorSequencia: { dias: number; inicio: number /* índice do dia no ano */ };
  /** Percentil da turma (ex.: 15 = top 15%). Só aparece se for <= 30. */
  topPercentSequencia?: number;
  horarioFavorito: { inicio: string; fim: string };
  diaFavorito: { nome: string; media: string };
  horasPorDiaSemana: number[]; // seg..dom
  recorde: { data: string; duracao: string };

  /** Conteúdo */
  aulas: number;
  cursosDestaque: { nome: string; detalhe: string }[];
  tempoPorMateria: { materia: string; horas: number }[];

  /** Prática */
  questoes: { total: number; acertos: number };
  acertoMensal: number[]; // 12 valores em %
  flashcards: number;
  revisaoFavorita: string;
  redacoes?: { melhorNota: number; tema: string; entregues: number; media: number; top10: boolean };

  /** Resultado */
  materiaQueEvoluiu: { materia: string; de: number; para: number };
  progresso: { cronograma: number; metas: number; modulos: number; simulados: number };
  /** nomeEn: versão em inglês usada no cartão compartilhável */
  perfil: { nome: string; nomeEn: string; tracos: [string, string, string] };

  metasSugeridas: string[];
};

/** Abaixo disso o aluno recebe a versão curta. */
export const CORTE_DIAS_VERSAO_COMPLETA = 7;
