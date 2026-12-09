import { StoryPlayer } from "@/components/retro/story-player";
import { parseModel } from "@/lib/model";
import { exemploCompleto, exemploCurto } from "@/lib/mock-data";

/**
 * /                 → versão completa (dados de exemplo)
 * /?versao=curta    → versão curta (aluno com pouca atividade)
 * /?tela=8          → abre direto na tela 8 (útil para apresentar ou revisar)
 * /?modelo=2         → abre no modelo visual 2 (Deck); 3 = Pôster. Também dá para trocar pelo botão "Modelo".
 *
 * Integração futura: buscar os dados do aluno logado na API da Tutory Hub
 * (ex.: getRetroData(alunoId)) e passar para <StoryPlayer data={...} />.
 */
export default async function Page({ searchParams }: { searchParams: Promise<{ versao?: string; tela?: string; modelo?: string }> }) {
  const { versao, tela, modelo } = await searchParams;
  const curta = versao === "curta";
  const inicio = Math.max(0, (parseInt(tela ?? "1", 10) || 1) - 1);
  return <StoryPlayer key={`${versao}-${tela}`} data={curta ? exemploCurto : exemploCompleto} inicio={inicio} modelo={parseModel(modelo)} />;
}
