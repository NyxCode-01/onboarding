/**
 * Nome e emoji de cada destino de encomenda, para a comunidade mostrar o pote
 * público sem carregar o catálogo inteiro do Café.
 * O teste estudos/src/encomenda/plano.test.ts confere que bate com os destinos de lá.
 */
export const NOMES_DOS_DESTINOS: Record<string, { nome: string; emoji: string }> = {
  engenharia: { nome: "Engenharia de software", emoji: "🏗️" },
  "back-end": { nome: "Back-end", emoji: "🎂" },
  "ia-engenharia": { nome: "Engenharia de IA", emoji: "🤖" },
  mobile: { nome: "Mobile", emoji: "📱" },
  "front-end": { nome: "Front-end", emoji: "🎨" },
  devops: { nome: "DevOps", emoji: "🚚" },
  ciberseguranca: { nome: "Cibersegurança", emoji: "🛡️" },
  qa: { nome: "Qualidade (QA)", emoji: "🔍" },
  "ui-ux": { nome: "UI/UX", emoji: "✏️" },
  produto: { nome: "Produto", emoji: "🧭" },
};
