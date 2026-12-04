import type { LinguagemMissao } from "./missoes";

export type OrientacaoLinguagem = {
  descricao: string;
  pistas: readonly string[];
  pontoDePartida: string;
};

/**
 * Pistas sobre COMO começar, nunca um programa pronto.
 * Todas as linguagens resolvem o MESMO problema; a organização do código pode variar.
 */
const ORIENTACOES: Record<string, Record<LinguagemMissao, readonly string[]>> = {
  gatinho: {
    c: [
      "Você pode guardar as alturas em variáveis do tipo double e usar scanf para receber os valores.",
      "Uma condição compara o alcance da escada com a altura do galho; cuidado com o caso em que são iguais.",
      "Para exibir metros com duas casas, procure como usar %.2f em printf.",
    ],
    python: [
      "Comece recebendo os dois valores com input e convertendo-os em números decimais.",
      "Pense em uma condição para quando o alcance da escada for suficiente e outra para quando faltar altura.",
      "Experimente usar uma f-string para imprimir apenas a diferença com duas casas decimais.",
    ],
    java: [
      "Scanner pode ler as duas alturas e double permite trabalhar com medidas decimais.",
      "Uma condição pode comparar o alcance e a altura sem exigir várias classes.",
      "Use System.out.printf com um formato de duas casas e Locale.US quando necessário.",
    ],
    javascript: [
      "Leia a entrada inteira com readFileSync(0) e transforme os dois valores em números com Number antes de comparar.",
      "Uma condição decide entre a escada que alcança e a que não alcança; pense no caso em que as alturas são iguais.",
      "toFixed(2) deixa a diferença com duas casas, e uma template string monta a frase de saída.",
    ],
    typescript: [
      "Leia os dois valores e guarde em variáveis do tipo number; o editor avisa se você esquecer de converter o texto.",
      "Crie uma função que recebe altura e alcance e devolve um texto; anote os tipos dos parâmetros e do retorno.",
      "Use toFixed(2) para mostrar quantos metros faltam com duas casas decimais.",
    ],
    dart: [
      "stdin.readLineSync() devolve String?; trate o nulo e use double.parse em cada parte da linha.",
      "Um if compara o alcance com a altura do galho; o caso de valores iguais também precisa de atenção.",
      "toStringAsFixed(2) formata a diferença com duas casas decimais.",
    ],
    go: [
      "fmt.Scan(&altura, &alcance) lê os dois números; declare as variáveis como float64.",
      "Uma condição simples resolve a missão; confira o caso em que a escada tem exatamente a altura do galho.",
      "Use fmt.Printf com %.2f para mostrar a diferença com duas casas decimais.",
    ],
  },
  incendio: {
    c: [
      "Comece identificando quais dados o operador digita e qual valor o programa deve exibir.",
      "Considere float ou double para valores de vazão e tempo; lembre de conferir se scanf leu os dados.",
      "Se o código ficar longo, coloque o cálculo em uma função que recebe os valores.",
    ],
    python: [
      "Use input para receber a vazão e o tempo. Lembre que ele devolve texto e precisa converter números.",
      "Mostre os litros com f-string e confira a unidade na saída.",
      "Experimente organizar a conta numa função pequena.",
    ],
    java: [
      "Leia os números com Scanner dentro de main e guarde-os em double.",
      "Pense na diferença entre os valores informados e o total que o programa vai mostrar.",
      "O desafio funciona com uma classe Main simples; crie um método de cálculo se quiser praticar organização.",
    ],
    javascript: [
      "Leia a vazão e os minutos de uma vez e converta com Number: o que chega da entrada é texto.",
      "A conta é pequena, mas vale guardar o resultado numa constante com um nome claro antes de mostrar.",
      "Se quiser praticar, coloque o cálculo numa arrow function que recebe vazão e tempo.",
    ],
    typescript: [
      "Converta a entrada para number logo no começo; depois disso o TypeScript garante que as contas são entre números.",
      "Uma função litrosUsados(vazao: number, minutos: number): number deixa o cálculo fácil de testar.",
      "Confira a unidade na saída e use toFixed quando o enunciado pedir casas decimais.",
    ],
    dart: [
      "Leia a linha com stdin.readLineSync(), quebre com split e converta cada parte com double.parse.",
      "Uma função de uma linha com => pode fazer a conta dos litros.",
      "Mostre o resultado com interpolação e toStringAsFixed, conferindo a unidade pedida.",
    ],
    go: [
      "Leia a vazão e os minutos com fmt.Scan em variáveis float64.",
      "Separe o cálculo numa função que recebe os dois valores e devolve os litros.",
      "Use fmt.Printf com o formato de casas decimais pedido no enunciado.",
    ],
  },
  cafeteria: {
    c: [
      "Um menu no terminal pode ser feito com números para representar cada bebida.",
      "Você pode guardar os preços em um vetor e pedir a quantidade de cada item.",
      "Use um laço para permitir novos pedidos até o cliente escolher finalizar.",
    ],
    python: [
      "Comece com uma lista de produtos e seus preços; dicionário também é uma boa opção.",
      "Use input, laço while e uma escolha para representar o momento de fechar a conta.",
      "Se perceber repetição de código, extraia uma função de cálculo.",
    ],
    java: [
      "Você pode começar com um array de preços e um Scanner para ler as escolhas.",
      "Use while para manter o menu ativo e if ou switch para conferir o produto.",
      "Não precisa criar herança: uma classe Main com métodos simples já é suficiente.",
    ],
    javascript: [
      "Um objeto pode guardar o preço de cada item do cardápio, com o nome do item como chave.",
      "Leia as quantidades, multiplique pelos preços e acumule o total com reduce ou com um laço.",
      "Se a mesma conta aparecer várias vezes, crie uma função que calcula o subtotal de um item.",
    ],
    typescript: [
      "Descreva o item do cardápio com uma interface (nome e preço) e guarde os itens num array tipado.",
      "Converta as quantidades para number antes de multiplicar; o editor ajuda a pegar o esquecimento.",
      "Uma função total(itens) com tipo de retorno number deixa o fechamento da conta claro.",
    ],
    dart: [
      "Um Map<String, double> é uma boa forma de guardar o cardápio com os preços.",
      "Leia as quantidades com int.parse e acumule o valor com um laço ou com fold.",
      "Se quiser praticar, crie uma classe Pedido com um getter que calcula o total.",
    ],
    go: [
      "Um map[string]float64 guarda o preço de cada item; as quantidades podem ser lidas com fmt.Scan.",
      "Acumule o total num for, multiplicando a quantidade pelo preço de cada item.",
      "Mostre o valor com fmt.Printf e duas casas decimais.",
    ],
  },
  abrigo: {
    c: [
      "Pense em uma struct Animal que reúna nome, espécie e idade.",
      "Guarde vários animais em um vetor de structs e use um laço para procurar pelo nome.",
      "A comparação de textos em C precisa de cuidado; pesquise strcmp da biblioteca string.h.",
    ],
    python: [
      "Uma classe Animal pode reunir os dados de cada bichinho; também é possível começar com dicionários.",
      "Guarde os cadastros em uma lista e procure percorrendo os itens.",
      "Se quiser praticar orientação a objetos, crie um método que formata os dados do animal.",
    ],
    java: [
      "Modele Animal como uma classe simples com nome, espécie e idade.",
      "Use ArrayList para guardar os animais; pense em como percorrer a lista com um laço.",
      "O bônus de herança é opcional: primeiro faça o cadastro funcionar com uma classe.",
    ],
    javascript: [
      "Cada animal pode ser um objeto com nome, espécie e idade; uma classe Animal também funciona.",
      "Guarde os cadastros num array e use find ou filter para procurar.",
      "Pense no que mostrar quando a busca não encontrar nenhum animal.",
    ],
    typescript: [
      "Uma interface Animal descreve nome, espécie e idade; o editor passa a sugerir os campos.",
      "Guarde os animais num Animal[] e procure com find; lembre que ele pode devolver undefined.",
      "Trate o caso de não encontrar antes de usar o resultado: o modo strict vai cobrar isso.",
    ],
    dart: [
      "Crie uma classe Animal com campos final e um construtor com parâmetros nomeados.",
      "Uma List<Animal> guarda os cadastros; where ajuda a filtrar e firstWhere a encontrar um só.",
      "Se a busca pode não encontrar nada, um método que devolve Animal? deixa isso explícito.",
    ],
    go: [
      "Um struct Animal reúne nome, espécie e idade; um slice []Animal guarda todos.",
      "Percorra o slice com for range para procurar pelo nome ou pela espécie.",
      "Uma função de busca pode devolver o animal e um bool dizendo se encontrou.",
    ],
  },
  nave: {
    c: [
      "Separe distância, consumo por quilômetro e combustível disponível em variáveis.",
      "Use tipos decimais e uma condição para comparar necessidade e disponibilidade.",
      "Teste com tanque exatamente suficiente e com tanque menor que o necessário.",
    ],
    python: [
      "Use float para os valores de combustível e distância.",
      "O if pode escolher entre uma mensagem de decolagem autorizada e outra de reabastecimento.",
      "Experimente dividir entrada, cálculo e exibição em funções.",
    ],
    java: [
      "Um Scanner pode ler os números no terminal; double serve para trabalhar com decimais.",
      "Coloque a verificação de combustível numa condição simples.",
      "Você não precisa de várias classes para esta missão; uma classe com métodos está ótima.",
    ],
    javascript: [
      "Converta distância, consumo e tanque com Number antes de fazer as contas.",
      "Uma condição escolhe entre a decolagem autorizada e o pedido de reabastecimento.",
      "Experimente separar entrada, cálculo e exibição em funções pequenas.",
    ],
    typescript: [
      "Uma função combustivelNecessario(distancia: number, consumo: number): number isola o cálculo.",
      'O resultado da verificação pode ser um union de textos, como "decolar" | "reabastecer".',
      "Formate os litros com toFixed quando o enunciado pedir casas decimais.",
    ],
    dart: [
      "Leia os três valores, converta com double.parse e guarde em variáveis final.",
      "Um if, ou um switch com condições, escolhe a mensagem de decolagem ou de reabastecimento.",
      "Experimente uma função com parâmetros nomeados para deixar claro o papel de cada valor.",
    ],
    go: [
      "Leia distância, consumo e tanque com fmt.Scan em variáveis float64.",
      "Coloque a verificação numa condição simples e mostre a mensagem certa.",
      "Uma função que devolve os litros necessários deixa o main curto e legível.",
    ],
  },
  laboratorio: {
    c: [
      "Uma struct Experimento pode guardar identificador, data e descrição curta.",
      "Comece armazenando os dados em memória, depois estude fopen, fprintf, fgets e fclose.",
      "Você pode usar um arquivo de texto simples; JSON não é obrigatório em C.",
    ],
    python: [
      "Dicionários ou pequenas classes podem representar experimentos.",
      "O módulo json ajuda a salvar e carregar uma lista de registros.",
      "Antes de ler um arquivo, pense em como seu programa vai lidar com o caso de ele ainda não existir.",
    ],
    java: [
      "Crie uma classe Experimento com poucos campos e uma lista para armazenar os registros.",
      "Para começar, salvar texto simples com Files é mais fácil que implementar um parser JSON.",
      "Confira o que deve acontecer quando não existir arquivo na primeira execução.",
    ],
    javascript: [
      "Cada experimento pode ser um objeto, e a lista inteira vira texto com JSON.stringify.",
      "No Node.js, o módulo node:fs tem readFileSync e writeFileSync para carregar e salvar o arquivo.",
      "Na primeira execução o arquivo ainda não existe: trate esse caso antes de ler.",
    ],
    typescript: [
      "Descreva o experimento com uma interface e guarde a lista num array tipado.",
      "JSON.parse devolve any: diga o tipo esperado e confira os campos antes de confiar nos dados.",
      "Use existsSync do node:fs para tratar a primeira execução, quando o arquivo ainda não existe.",
    ],
    dart: [
      "Uma classe Experimento com toJson e um construtor fromJson facilita salvar e carregar.",
      "O dart:convert tem jsonEncode e jsonDecode; o dart:io tem File para ler e escrever.",
      "Confira com existsSync se o arquivo já existe antes de ler na primeira execução.",
    ],
    go: [
      "Um struct Experimento com tags json e o pacote encoding/json resolvem o formato do arquivo.",
      "os.ReadFile e os.WriteFile leem e gravam o arquivo inteiro; confira o erro devolvido.",
      "Na primeira execução o arquivo não existe: trate esse erro como lista vazia, e não como falha.",
    ],
  },
  castelo: {
    c: [
      "Crie uma struct Item com nome e quantidade atual.",
      "Organize as operações de entrada e retirada em funções que recebem o item e a quantidade.",
      "Pense em como impedir uma retirada maior que o estoque sem deixar valores negativos.",
    ],
    python: [
      "Uma classe Item com atributo quantidade e métodos pode organizar o estoque.",
      "Diferencie adicionar, retirar e listar: cada responsabilidade deve ficar clara.",
      "A herança é um bônus: uma classe ItemPerecivel pode acrescentar uma informação à classe Item.",
    ],
    java: [
      "Use uma classe Item e métodos que alterem o estoque de forma controlada.",
      "Prefira validar a quantidade antes de atualizar o atributo.",
      "Para o bônus, experimente uma classe ItemPerecivel que estenda Item, sem exagerar na hierarquia.",
    ],
    javascript: [
      "Uma classe Item com quantidade e métodos para adicionar e retirar mantém o estoque organizado.",
      "Valide a quantidade dentro do método, antes de alterar o atributo.",
      "Campos privados com # impedem que o resto do código mude o estoque sem passar pela validação.",
    ],
    typescript: [
      "Uma classe Item com quantidade private e métodos adicionar e retirar controla o estoque.",
      "Faça o método retirar devolver se deu certo, e deixe a mensagem para quem chama.",
      "Para o bônus, uma classe ItemPerecivel pode usar extends Item, sem exagerar na hierarquia.",
    ],
    dart: [
      "Uma classe Item com o campo _quantidade e um getter deixa ler o estoque sem permitir mudar direto.",
      "Valide no método antes de alterar: nada de estoque negativo.",
      "Para o bônus, ItemPerecivel extends Item pode acrescentar a data de validade.",
    ],
    go: [
      "Um struct Item e métodos com receptor *Item podem adicionar e retirar do estoque.",
      "O método de retirar pode devolver um error quando faltar quantidade.",
      "Go não tem herança: para o bônus, experimente colocar Item dentro de outro struct (composição).",
    ],
  },
  farol: {
    c: [
      "Leia dois valores numéricos e confira se o gasto por hora é maior que zero.",
      "Escolha float ou double se precisar de horas com casas decimais.",
      "Tente imprimir uma mensagem clara para uma entrada inválida em vez de dividir por zero.",
    ],
    python: [
      "Separe o momento de converter a entrada de texto e o momento de calcular.",
      "Uma condição pode impedir divisão por zero.",
      "Apresente a autonomia com a unidade horas, usando f-string.",
    ],
    java: [
      "Use Scanner para ler energia e consumo por hora; double é uma boa escolha.",
      "Uma condição antes da divisão impede valores inválidos.",
      "Imprima a autonomia de forma legível, sem exigir classes extras.",
    ],
    javascript: [
      "Converta a energia e o consumo com Number e confira se o resultado não é NaN.",
      "Uma condição antes da divisão impede consumo zero.",
      "Mostre a autonomia com a unidade horas, usando toFixed se precisar de casas decimais.",
    ],
    typescript: [
      "Uma função autonomia(energia: number, consumo: number) isola o cálculo.",
      "O retorno pode ser number | null para representar o consumo inválido; trate os dois casos.",
      "Formate a saída com toFixed e confira a unidade pedida.",
    ],
    dart: [
      "double.tryParse devolve null quando o texto não é número: um jeito seguro de validar a entrada.",
      "Uma condição antes da divisão impede valores inválidos.",
      "Mostre a autonomia com toStringAsFixed e a unidade horas.",
    ],
    go: [
      "Leia energia e consumo com fmt.Scan em float64 e confira o erro devolvido.",
      "Uma função pode devolver as horas e um error quando o consumo for zero ou negativo.",
      "Use fmt.Printf com o formato de casas decimais pedido no enunciado.",
    ],
  },
  biblioteca: {
    c: [
      "Uma struct Livro pode reunir título, autor e uma marcação de emprestado.",
      "Use um vetor para guardar os livros e funções para realizar empréstimo e devolução.",
      "Para procurar pelo título, pesquise comparação de strings em C.",
    ],
    python: [
      "Uma lista de livros pode guardar dicionários ou instâncias de uma classe Livro.",
      "Faça funções distintas para listar, emprestar e devolver.",
      "Pense em como avisar quando o livro não existir ou já estiver emprestado.",
    ],
    java: [
      "Experimente uma classe Livro e um ArrayList para o catálogo.",
      "Métodos de empréstimo e devolução podem alterar a disponibilidade do livro.",
      "Só depois de funcionar em memória pense em salvar os registros em arquivo.",
    ],
    javascript: [
      "Cada livro pode ser um objeto com título e um campo disponivel; o catálogo é um array.",
      "Crie funções separadas para listar, emprestar e devolver.",
      "Pense na mensagem para o livro que não existe ou que já está emprestado.",
    ],
    typescript: [
      "Uma interface Livro com titulo e disponivel: boolean descreve o catálogo.",
      'Funções emprestar e devolver podem devolver um union de resultados, como "ok" | "indisponivel" | "nao-encontrado".',
      "find pode devolver undefined: trate o livro inexistente antes de mudar a disponibilidade.",
    ],
    dart: [
      "Uma classe Livro com o campo disponivel e métodos emprestar e devolver organiza as regras.",
      "Uma List<Livro> guarda o catálogo; procure com where ou com um laço.",
      "Trate o livro que não existe e o que já está emprestado antes de mudar o estado.",
    ],
    go: [
      "Um struct Livro com o campo Disponivel e um slice de livros formam o catálogo.",
      "Métodos com receptor ponteiro alteram a disponibilidade do livro original.",
      "Devolva um error quando o livro não existir ou já estiver emprestado.",
    ],
  },
  robo: {
    c: [
      "Use uma struct Entrega para guardar destino e situação.",
      "Um vetor permite registrar várias entregas; funções podem marcar uma tarefa como concluída.",
      "Defina antes quais estados você vai aceitar para não criar situações confusas.",
    ],
    python: [
      "Uma classe Entrega com um atributo de situação pode simplificar a organização.",
      "Guarde as entregas numa lista e altere a situação de uma delas.",
      "Use um filtro ou laço separado para mostrar as tarefas que ainda faltam.",
    ],
    java: [
      "Uma classe Entrega pode ter destino e situação; use ArrayList para manter a lista.",
      "Um método concluir pode atualizar o estado de um objeto escolhido.",
      "Se quiser herança como bônus, diferencie tipos de tarefa, mas primeiro termine o gerenciador básico.",
    ],
    javascript: [
      "Uma classe Entrega com destino e situação simplifica a organização.",
      "Guarde as entregas num array e mude a situação de uma delas por um método concluir.",
      "filter separa as entregas que ainda faltam para mostrar o trabalho restante.",
    ],
    typescript: [
      'A situação pode ser um union de textos, como "pendente" | "entregue": nada de situação inventada.',
      "Uma classe Entrega com um método concluir mantém a regra num lugar só.",
      "Use filter com o tipo certo para listar só as pendentes.",
    ],
    dart: [
      "Uma classe Entrega com destino e um campo de situação, alterado por um método concluir.",
      "Uma List<Entrega> guarda tudo; where filtra as que ainda faltam (não esqueça o toList).",
      "Um enum é um jeito elegante de representar as situações em Dart.",
    ],
    go: [
      "Um struct Entrega com Destino e Concluida, guardado num slice.",
      "Um método com receptor *Entrega pode marcar a entrega como concluída.",
      "Percorra o slice com for range para contar e mostrar as que faltam.",
    ],
  },
  jardim: {
    c: [
      "Uma struct Planta pode guardar nome e necessidade diária de água.",
      "Use um vetor para armazenar várias plantas e um laço para somar os consumos.",
      "Organize o cálculo em função se quiser praticar modularização.",
    ],
    python: [
      "Represente cada planta com um dicionário ou uma classe simples.",
      "Uma lista guarda os cadastros e um laço percorre as necessidades de água.",
      "Mostre a unidade usada para a água: litros por dia, por exemplo.",
    ],
    java: [
      "Uma classe Planta pode guardar nome e consumo; uma lista reúne as plantas.",
      "Percorra a coleção para obter o total de água.",
      "O desafio não precisa de interface gráfica nem de banco de dados.",
    ],
    javascript: [
      "Cada planta pode ser um objeto com nome e consumo diário de água.",
      "Um array guarda o jardim, e reduce soma a água necessária.",
      "Mostre a unidade da água na saída: litros por dia, por exemplo.",
    ],
    typescript: [
      "Uma interface Planta com nome e consumo tipa o cadastro.",
      "reduce com valor inicial 0 soma o consumo de um Planta[].",
      "Converta a entrada para number antes de cadastrar a planta.",
    ],
    dart: [
      "Uma classe Planta com nome e consumo, numa List<Planta>.",
      "fold soma o consumo de todas as plantas do jardim.",
      "Mostre a água com toStringAsFixed e a unidade usada.",
    ],
    go: [
      "Um struct Planta com Nome e Consumo, guardado num slice.",
      "Um for range acumula a água necessária para o jardim.",
      "Use fmt.Printf para mostrar o total com a unidade.",
    ],
  },
  feira: {
    c: [
      "Use variáveis decimais para preço, desconto e valor pago.",
      "Pense em como transformar um percentual informado em uma parcela do subtotal.",
      "Confira o caso em que o dinheiro entregue não cobre a compra.",
    ],
    python: [
      "Use float para os preços e converta o valor de entrada antes de fazer contas.",
      "Separe subtotal, desconto e pagamento em etapas claras.",
      "Uma função de formatação pode deixar os valores com duas casas.",
    ],
    java: [
      "Use double para os valores monetários deste exercício introdutório e Scanner para as entradas.",
      "Organize o cálculo por etapas e use uma condição para verificar o pagamento.",
      "Para aplicações financeiras reais, você estudará BigDecimal; aqui o foco é a lógica básica.",
    ],
    javascript: [
      "Converta os preços com Number e confira com Number.isNaN o valor que não é número.",
      "Separe subtotal, desconto e pagamento em etapas com nomes claros.",
      "toFixed(2) deixa os valores com duas casas; lembre que 0.1 + 0.2 não dá exatamente 0.3.",
    ],
    typescript: [
      "Uma função para cada etapa (subtotal, desconto, troco), todas com parâmetros number.",
      "O resultado do pagamento pode ser um union: troco ou valor que falta.",
      "Formate com toFixed(2) só na hora de mostrar, não no meio das contas.",
    ],
    dart: [
      "Leia os valores com double.parse (ou tryParse, para validar).",
      "Organize o cálculo em etapas e use uma condição para conferir se o pagamento é suficiente.",
      "toStringAsFixed(2) formata os valores na saída.",
    ],
    go: [
      "Leia os valores com fmt.Scan em float64.",
      "Organize subtotal, desconto e troco em etapas, com uma condição para o pagamento insuficiente.",
      "Use %.2f no fmt.Printf; em sistemas financeiros reais, os valores costumam ser guardados em centavos inteiros.",
    ],
  },
  pinguim: {
    c: [
      "Crie perguntas com alternativas numeradas e registre a opção escolhida.",
      "Um vetor pode guardar as respostas corretas; um laço ajuda a repetir as rodadas.",
      "A pontuação pode começar em zero e mudar a cada resposta correta.",
    ],
    python: [
      "Uma lista de dicionários pode organizar enunciados, opções e respostas.",
      "Percorra as perguntas e compare a escolha do participante com a alternativa correta.",
      "No final, exiba acertos sem mostrar todas as respostas antes da tentativa.",
    ],
    java: [
      "Use arrays ou ArrayList para organizar as perguntas e Scanner para as respostas.",
      "Um laço percorre as questões e a pontuação aumenta em caso de acerto.",
      "Se quiser ir além, modele Pergunta como uma classe. Não é obrigatório.",
    ],
    javascript: [
      "Um array de objetos pode guardar cada pergunta, as alternativas e a resposta certa.",
      "Percorra as perguntas com for...of e compare a escolha lida com a correta.",
      "Mostre a pontuação só no fim, sem revelar as respostas antes da tentativa.",
    ],
    typescript: [
      "Uma interface Pergunta com enunciado, alternativas: string[] e correta organiza o quiz.",
      "Percorra o Pergunta[] e some um ponto a cada acerto.",
      'Se quiser ir além, crie um type para a alternativa, como "a" | "b" | "c".',
    ],
    dart: [
      "Uma classe Pergunta com enunciado, alternativas e resposta organiza o quiz.",
      "Percorra a List<Pergunta> com for-in e compare a resposta lida com a correta.",
      "No fim, mostre os acertos com interpolação.",
    ],
    go: [
      "Um struct Pergunta e um slice com todas as perguntas organizam o quiz.",
      "Percorra com for range, leia a resposta com fmt.Scan e conte os acertos.",
      "Mostre a pontuação final com fmt.Printf.",
    ],
  },
};

const POR_LINGUAGEM: Record<LinguagemMissao, { descricao: string; pontoDePartida: string }> = {
  c: {
    descricao:
      "Em C, você começa com variáveis, funções e entrada/saída no terminal. Para organizar dados relacionados, use struct e funções: C não tem classes nem herança nativas.",
    pontoDePartida:
      "Relembre stdio.h, printf, scanf, if e for. Quando a missão crescer, separe uma função de cada vez.",
  },
  python: {
    descricao:
      "Em Python, você pode começar com funções, listas e dicionários. Quando o projeto pedir registros com comportamento, experimente uma classe simples.",
    pontoDePartida:
      "Relembre input, print, if, for e funções. Se a missão pedir objetos, avance para as aulas de classes.",
  },
  java: {
    descricao:
      "Em Java, tudo começa dentro de uma classe. Você pode resolver problemas básicos em Main e avançar para classes de domínio e pequenos métodos quando fizer sentido.",
    pontoDePartida:
      "Relembre Scanner, tipos, if, loops e métodos. Se precisar representar registros, use classes e coleções.",
  },
  javascript: {
    descricao:
      "Em JavaScript, você pode começar com funções, arrays e objetos e avançar para classes quando a missão pedir registros com comportamento. A entrada chega pelo stdin do Node.js.",
    pontoDePartida:
      "Relembre readFileSync(0), Number, if, for...of e funções. Para registros, use objetos ou classes.",
  },
  typescript: {
    descricao:
      "Em TypeScript, o problema é o mesmo do JavaScript, mas os tipos ajudam: descreva os dados com interfaces ou types e deixe o editor apontar os erros antes de rodar.",
    pontoDePartida:
      "Relembre a leitura com readFileSync(0), as anotações de tipo e as interfaces. Rode o tsc antes de enviar.",
  },
  dart: {
    descricao:
      "Em Dart, tudo começa na função main. Você pode resolver os problemas básicos com variáveis e funções e usar classes, como no Flutter, quando a missão pedir registros.",
    pontoDePartida:
      "Relembre stdin.readLineSync, null safety, int.parse e double.parse, laços e classes com parâmetros nomeados.",
  },
  go: {
    descricao:
      "Em Go, você organiza o programa com funções e structs: não há classes nem herança, mas métodos e interfaces dão conta dos registros com comportamento.",
    pontoDePartida:
      "Relembre fmt.Scan, o bufio.Scanner para linhas, if, for, slices, maps e o padrão if err != nil.",
  },
};

export function orientacaoDaMissao(id: string, linguagem: LinguagemMissao): OrientacaoLinguagem {
  const base = POR_LINGUAGEM[linguagem];
  return {
    ...base,
    pistas: ORIENTACOES[id]?.[linguagem] ?? [
      "Leia o enunciado e anote quais informações entram e saem do programa.",
      "Monte uma versão simples antes de adicionar funcionalidades extras.",
      "Teste resultados esperados e entradas inválidas.",
    ],
  };
}
