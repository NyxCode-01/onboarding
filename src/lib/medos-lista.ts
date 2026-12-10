import { ESTUDOS_URL } from "@/config";

/**
 * Os medos do "Você não está sozinho" (Meu cantinho) e do pedido da encomenda (Café).
 * Só importa o config, para o Café poder usar sem levar a comunidade inteira junto.
 */
// Lista fechada (sem texto livre): ninguém é reconhecido pelo que escreveu e não precisa de moderação.
// Os ids precisam bater com supabase/migrations/0005_medos.sql.
export const MEDOS = [
  {
    id: "ia",
    texto: "A IA tomar o meu lugar",
    resposta:
      "A IA escreve código, mas não sabe o que vale a pena construir, nem conversa com o time ou entende o problema da pessoa do outro lado. Quem aprende a usar a IA a seu favor sai na frente.",
    link: { rotulo: "Trilha Programando com IA", url: `${ESTUDOS_URL}/ia` },
  },
  {
    id: "insuficiente",
    texto: "Não ser bom(boa) o suficiente",
    resposta:
      "Tem nome: síndrome do impostor. Quase todo mundo que você admira já sentiu isso, e muitos ainda sentem. O antídoto é comparar você com você de ontem, não com os outros.",
    link: { rotulo: "Ver a galera no mural", url: "/mural" },
  },
  {
    id: "emprego",
    texto: "Não conseguir o primeiro estágio ou emprego",
    resposta:
      "O primeiro é o mais difícil, e projetos de verdade no GitHub pesam muito. É exatamente o que a gente está fazendo aqui: PRs, missões e um projeto em equipe.",
    link: { rotulo: "Conhecer as profissões", url: `${ESTUDOS_URL}/#profissoes` },
  },
  {
    id: "rapido",
    texto: "A tecnologia mudar rápido demais e eu ficar para trás",
    resposta:
      "As ferramentas mudam; a base, quase nada. Lógica, fundamentos e saber aprender valem para qualquer linguagem que aparecer.",
    link: { rotulo: "Começar pelos fundamentos", url: `${ESTUDOS_URL}/fundamentos` },
  },
  {
    id: "logica",
    texto: "Não entender lógica de programação",
    resposta:
      "Lógica não é dom: é treino. Ninguém nasce sabendo, e todo mundo travou no primeiro laço de repetição. Um passo de cada vez.",
    link: { rotulo: "Trilha de Lógica", url: `${ESTUDOS_URL}/logica` },
  },
  {
    id: "errar",
    texto: "Errar na frente dos outros",
    resposta:
      "Aqui, errar faz parte do PR. Todo check vermelho é uma aula, e quem revisa o seu código está do seu lado.",
    link: { rotulo: "Rever o Desafio 1", url: "/desafio-pr" },
  },
  {
    id: "area",
    texto: "Escolher a área errada",
    resposta:
      "Não existe escolha definitiva: muita gente começa no front e vai para dados, ou sai do back para o mobile. O que você aprende em uma área serve na outra.",
    link: { rotulo: "Explorar as áreas", url: `${ESTUDOS_URL}/produto` },
  },
  {
    id: "ingles",
    texto: "Não saber inglês",
    resposta:
      "Dá para começar sem, e o inglês técnico vem com o tempo: mensagens de erro, documentação, nomes de funções. Um pouquinho por dia já muda tudo.",
    link: null,
  },
] as const;
export type MedoId = (typeof MEDOS)[number]["id"];
export const MAX_MEDOS = 3;
