import type { LinguagemMissao } from "./missoes";

/** Estruturas para copiar e completar; nenhuma delas resolve o enunciado. */
type Entrada = {
  objetivo: string;
  c: string;
  python: string;
  java: string;
  /** Leitura em JavaScript e TypeScript (a mesma linha; o TypeScript ganha os tipos). */
  js: string;
  ts: string;
  dart: string;
  go: string;
};

const ENTRADAS: Record<string, Entrada> = {
  gatinho: {
    objetivo: "comparar o alcance da escada com a altura do galho",
    c: '    double altura, alcance;\n    if (scanf("%lf %lf", &altura, &alcance) != 2) return 0;',
    python: "altura, alcance = map(float, input().split())",
    java: "        double altura = entrada.nextDouble();\n        double alcance = entrada.nextDouble();",
    js: "const [altura, alcance] = lerEntrada().split(/\\s+/).map(Number);",
    ts: "const [altura, alcance]: number[] = lerEntrada().split(/\\s+/).map(Number);",
    dart: "  final valores = lerLinha().split(RegExp(r'\\s+'));\n  final altura = double.parse(valores[0]);\n  final alcance = double.parse(valores[1]);",
    go: "\tvar altura, alcance float64\n\tfmt.Scan(&altura, &alcance)",
  },
  incendio: {
    objetivo: "calcular quantos litros de água serão usados",
    c: '    double vazao, minutos;\n    if (scanf("%lf %lf", &vazao, &minutos) != 2) return 0;',
    python: "vazao, minutos = map(float, input().split())",
    java: "        double vazao = entrada.nextDouble();\n        double minutos = entrada.nextDouble();",
    js: "const [vazao, minutos] = lerEntrada().split(/\\s+/).map(Number);",
    ts: "const [vazao, minutos]: number[] = lerEntrada().split(/\\s+/).map(Number);",
    dart: "  final valores = lerLinha().split(RegExp(r'\\s+'));\n  final vazao = double.parse(valores[0]);\n  final minutos = double.parse(valores[1]);",
    go: "\tvar vazao, minutos float64\n\tfmt.Scan(&vazao, &minutos)",
  },
  cafeteria: {
    objetivo: "calcular o valor total dos três tipos de pedidos",
    c: '    int cafes, bolos, chas;\n    if (scanf("%d %d %d", &cafes, &bolos, &chas) != 3) return 0;',
    python: "cafes, bolos, chas = map(int, input().split())",
    java: "        int cafes = entrada.nextInt();\n        int bolos = entrada.nextInt();\n        int chas = entrada.nextInt();",
    js: "const [cafes, bolos, chas] = lerEntrada().split(/\\s+/).map(Number);",
    ts: "const [cafes, bolos, chas]: number[] = lerEntrada().split(/\\s+/).map(Number);",
    dart: "  final valores = lerLinha().split(RegExp(r'\\s+'));\n  final cafes = int.parse(valores[0]);\n  final bolos = int.parse(valores[1]);\n  final chas = int.parse(valores[2]);",
    go: "\tvar cafes, bolos, chas int\n\tfmt.Scan(&cafes, &bolos, &chas)",
  },
  nave: {
    objetivo: "verificar se há combustível suficiente para a viagem",
    c: '    double distancia, consumo, tanque;\n    if (scanf("%lf %lf %lf", &distancia, &consumo, &tanque) != 3) return 0;',
    python: "distancia, consumo, tanque = map(float, input().split())",
    java: "        double distancia = entrada.nextDouble();\n        double consumo = entrada.nextDouble();\n        double tanque = entrada.nextDouble();",
    js: "const [distancia, consumo, tanque] = lerEntrada().split(/\\s+/).map(Number);",
    ts: "const [distancia, consumo, tanque]: number[] = lerEntrada().split(/\\s+/).map(Number);",
    dart: "  final valores = lerLinha().split(RegExp(r'\\s+'));\n  final distancia = double.parse(valores[0]);\n  final consumo = double.parse(valores[1]);\n  final tanque = double.parse(valores[2]);",
    go: "\tvar distancia, consumo, tanque float64\n\tfmt.Scan(&distancia, &consumo, &tanque)",
  },
  castelo: {
    objetivo: "registrar o estoque e conferir a entrada ou a retirada de itens",
    c: '    int quantidadeDeItens;\n    if (scanf("%d", &quantidadeDeItens) != 1) return 0;\n    // TODO: leia o nome e o estoque de cada item.',
    python: "quantidade_de_itens = int(input())\n# TODO: leia o nome e o estoque de cada item.",
    java: "        int quantidadeDeItens = entrada.nextInt();\n        // TODO: leia o nome e o estoque de cada item.",
    js: 'const linhas = lerEntrada().split("\\n").map((linha) => linha.trim());\nconst quantidadeDeItens = Number(linhas[0]);\n// TODO: leia o nome e o estoque de cada item.',
    ts: 'const linhas: string[] = lerEntrada().split("\\n").map((linha) => linha.trim());\nconst quantidadeDeItens: number = Number(linhas[0]);\n// TODO: leia o nome e o estoque de cada item.',
    dart: "  final quantidadeDeItens = int.parse(lerLinha());\n  // TODO: leia o nome e o estoque de cada item.",
    go: "\tvar quantidadeDeItens int\n\tfmt.Scan(&quantidadeDeItens)\n\t// TODO: leia o nome e o estoque de cada item.",
  },
};

/** Primeiras linhas do arquivo: como ler a entrada em cada linguagem. */
const CABECALHO_JS = [
  'const { readFileSync } = require("node:fs");',
  "",
  "// Lê tudo o que chegou pela entrada padrão (o teclado ou o arquivo de teste).",
  "function lerEntrada() {",
  '  return readFileSync(0, "utf8").trim();',
  "}",
  "",
];
const CABECALHO_TS = [
  'import { readFileSync } from "node:fs";',
  "",
  "// Lê tudo o que chegou pela entrada padrão (o teclado ou o arquivo de teste).",
  "function lerEntrada(): string {",
  '  return readFileSync(0, "utf8").trim();',
  "}",
  "",
];
const CABECALHO_DART = [
  "import 'dart:io';",
  "",
  "// Lê uma linha da entrada; devolve '' quando a entrada acabou.",
  "String lerLinha() => (stdin.readLineSync() ?? '').trim();",
  "",
];

const GENERICOS: Record<LinguagemMissao, string> = {
  c: "#include <stdio.h>\n\nint main(void) {\n    // TODO: leia a entrada descrita no enunciado.\n    // TODO: implemente a lógica.\n    // TODO: imprima somente a saída exigida pelos testes.\n    return 0;\n}",
  python:
    "# TODO: leia a entrada descrita no enunciado.\n# TODO: implemente a lógica.\n# TODO: imprima somente a saída exigida pelos testes.",
  java: "import java.util.Scanner;\nimport java.util.Locale;\n\n// Main não é public: o arquivo pode se chamar seu-username.java.\nclass Main {\n    public static void main(String[] args) {\n        Scanner entrada = new Scanner(System.in);\n        entrada.useLocale(Locale.US);\n        // TODO: leia os dados e implemente a lógica.\n        // TODO: imprima a saída exata.\n        entrada.close();\n    }\n}",
  javascript: [
    ...CABECALHO_JS,
    "// TODO: separe a entrada em linhas ou números, como pede o enunciado.",
    "const entrada = lerEntrada();",
    "",
    "// TODO: implemente a lógica.",
    "// TODO: imprima somente a saída exigida pelos testes.",
  ].join("\n"),
  typescript: [
    ...CABECALHO_TS,
    "// TODO: separe a entrada em linhas ou números, como pede o enunciado.",
    "const entrada: string = lerEntrada();",
    "",
    "// TODO: implemente a lógica.",
    "// TODO: imprima somente a saída exigida pelos testes.",
  ].join("\n"),
  dart: [
    ...CABECALHO_DART,
    "void main() {",
    "  // TODO: leia a entrada descrita no enunciado com lerLinha().",
    "  // TODO: implemente a lógica.",
    "  // TODO: imprima somente a saída exigida pelos testes.",
    "}",
  ].join("\n"),
  go: [
    "package main",
    "",
    "import (",
    '\t"bufio"',
    '\t"os"',
    ")",
    "",
    "func main() {",
    "\tleitor := bufio.NewScanner(os.Stdin)",
    "\tfor leitor.Scan() {",
    "\t\tlinha := leitor.Text()",
    "\t\t_ = linha // TODO: use a linha (e apague este _ = linha).",
    "\t}",
    "\t// TODO: implemente a lógica.",
    '\t// TODO: imprima somente a saída exigida pelos testes (importe "fmt" e use fmt.Println).',
    "}",
  ].join("\n"),
};

/** Entrega um arquivo inicial que pode ser executado, mas NÃO é um gabarito. */
export function codigoInicialDaMissao(id: string, linguagem: LinguagemMissao): string {
  const info = ENTRADAS[id];
  if (!info) return GENERICOS[linguagem];

  switch (linguagem) {
    case "c":
      return [
        "#include <stdio.h>",
        "",
        "int main(void) {",
        info.c,
        "",
        "    // TODO: " + info.objetivo + ".",
        "    // TODO: imprima apenas a saída pedida no README (sem prompts extras).",
        "    return 0;",
        "}",
      ].join("\n");
    case "python":
      return [
        "# Comece lendo os dados no formato do enunciado:",
        info.python,
        "",
        "# TODO: " + info.objetivo + ".",
        "# TODO: imprima apenas a saída pedida no README (sem prompts extras).",
      ].join("\n");
    case "java":
      return [
        "import java.util.Scanner;",
        "import java.util.Locale;",
        "",
        "// Main não é public: o arquivo pode se chamar seu-username.java.",
        "class Main {",
        "    public static void main(String[] args) {",
        "        Scanner entrada = new Scanner(System.in);",
        "        entrada.useLocale(Locale.US);",
        info.java,
        "",
        "        // TODO: " + info.objetivo + ".",
        "        // TODO: imprima apenas a saída pedida no README.",
        "        entrada.close();",
        "    }",
        "}",
      ].join("\n");
    case "javascript":
    case "typescript":
      return [
        ...(linguagem === "javascript" ? CABECALHO_JS : CABECALHO_TS),
        "// Comece lendo os dados no formato do enunciado:",
        linguagem === "javascript" ? info.js : info.ts,
        "",
        "// TODO: " + info.objetivo + ".",
        "// TODO: imprima apenas a saída pedida no README (sem prompts extras).",
      ].join("\n");
    case "dart":
      return [
        ...CABECALHO_DART,
        "void main() {",
        "  // Comece lendo os dados no formato do enunciado:",
        info.dart,
        "",
        "  // TODO: " + info.objetivo + ".",
        "  // TODO: imprima apenas a saída pedida no README (sem prompts extras).",
        "}",
      ].join("\n");
    case "go":
      return [
        "package main",
        "",
        'import "fmt"',
        "",
        "func main() {",
        "\t// Comece lendo os dados no formato do enunciado:",
        info.go,
        "",
        "\t// TODO: " + info.objetivo + ".",
        "\t// TODO: imprima apenas a saída pedida no README (sem prompts extras).",
        "}",
      ].join("\n");
  }
}
