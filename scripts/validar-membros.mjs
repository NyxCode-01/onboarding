// Valida os arquivos da pasta membros/ antes do merge.
// Roda no GitHub Actions a cada Pull Request e localmente com: npm run validar-membros
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const AREAS = [
  "Front-end",
  "Back-end",
  "Mobile",
  "UI/UX Design",
  "QA/Testes",
  "Banco de Dados",
  "DevOps",
  "PO/Produto",
  "Ainda não sei",
];
const PERIODOS = [
  "1º",
  "2º",
  "3º",
  "4º",
  "5º",
  "6º",
  "7º",
  "8º",
  "9º",
  "10º",
  "Já formado",
  "Prefiro não informar",
];

const ESTILOS = ["gamificado", "floresta", "clean", "lofi", "terminal", "brutalismo"];

// Mantenha igual a TEMAS em src/lib/community.ts.
const TEMAS = [
  "Git e GitHub",
  "Lógica",
  "C",
  "Python",
  "Java",
  "JavaScript",
  "TypeScript",
  "Dart e Flutter",
  "Go",
  "HTML e CSS",
  "React",
  "Banco de dados",
  "Design e Figma",
  "Testes",
  "Linux e terminal",
  "Inglês",
];
const listaDeTemas = (campo) =>
  z
    .array(z.enum(TEMAS, { errorMap: () => ({ message: `temas válidos: ${TEMAS.join(", ")}` }) }))
    .min(1, `se usar o campo "${campo}", coloque pelo menos um tema`)
    .max(5, `escolha até 5 temas em "${campo}"`)
    .refine((lista) => new Set(lista).size === lista.length, "não repita temas")
    .optional();

const membro = z
  .object({
    github: z
      .string()
      .regex(
        /^[a-z0-9]([a-z0-9-]{0,37}[a-z0-9])?$/,
        "use seu username do GitHub em minúsculas, sem @",
      ),
    nome: z
      .string()
      .trim()
      .min(1, "o nome não pode ficar vazio")
      .max(80, "o nome pode ter até 80 caracteres"),
    avatar: z
      .string()
      .max(500)
      .refine(
        (v) => /^\/avatares\/[a-z]+\/\d{2}\.svg$/.test(v) || /^https:\/\/\S+$/.test(v),
        "use o avatar que o site gerou (/avatares/...) ou um link https://",
      ),
    periodo: z.enum(PERIODOS, {
      errorMap: () => ({ message: `use um destes: ${PERIODOS.join(", ")}` }),
    }),
    areas: z
      .array(z.enum(AREAS, { errorMap: () => ({ message: `áreas válidas: ${AREAS.join(", ")}` }) }))
      .min(1, "escolha pelo menos uma área"),
    frase: z.string().max(80, "a frase pode ter até 80 caracteres"),
    entrouEm: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, "use o formato AAAA-MM-DD"),
    estilo: z
      .enum(ESTILOS, { errorMap: () => ({ message: `estilos válidos: ${ESTILOS.join(", ")}` }) })
      .optional(),
    ajudo: listaDeTemas("ajudo"),
    aprendendo: listaDeTemas("aprendendo"),
  })
  .strict();

const pasta = "membros";
let erros = 0;

// Tudo precisa ficar direto em membros/: subpastas e outros tipos de arquivo não aparecem no mural.
for (const item of readdirSync(pasta, { withFileTypes: true })) {
  if (item.isDirectory()) {
    console.error(
      `❌ ${join(pasta, item.name)}/: não crie pastas aqui dentro. O arquivo vai direto em membros/<seu-username>.json (se você já estava na pasta membros, digite só o nome do arquivo).`,
    );
    erros++;
  } else if (!item.name.endsWith(".json")) {
    console.error(
      `❌ ${join(pasta, item.name)}: o arquivo precisa terminar em .json → membros/<seu-username>.json`,
    );
    erros++;
  }
}

for (const arquivo of readdirSync(pasta)
  .filter((f) => f.endsWith(".json"))
  .sort()) {
  const caminho = join(pasta, arquivo);
  const texto = readFileSync(caminho, "utf8");
  let dados;

  try {
    dados = JSON.parse(texto);
  } catch (e) {
    const pos = Number(/position (\d+)/.exec(e.message)?.[1]);
    const linha = Number.isNaN(pos) ? "?" : texto.slice(0, pos).split("\n").length;
    console.error(
      `❌ ${caminho}: o JSON está quebrado perto da linha ${linha}. Confira vírgulas, aspas e chaves 😉`,
    );
    erros++;
    continue;
  }

  const resultado = membro.safeParse(dados);
  if (!resultado.success) {
    for (const issue of resultado.error.issues) {
      const campo = issue.path.join(".") || "(arquivo)";
      const msg =
        issue.code === "unrecognized_keys"
          ? `campo não esperado: ${issue.keys.join(", ")}`
          : issue.message;
      console.error(`❌ ${caminho} → "${campo}": ${msg}`);
    }
    erros++;
    continue;
  }

  if (!arquivo.startsWith("_") && arquivo !== `${dados.github}.json`) {
    console.error(
      `❌ ${caminho}: o nome do arquivo precisa ser igual ao seu username → membros/${dados.github}.json`,
    );
    erros++;
    continue;
  }

  console.log(`✅ ${caminho}`);
}

if (erros > 0) {
  console.error(
    `\n${erros} arquivo(s) com problema. Corrija e faça um novo commit no mesmo PR, que o check roda de novo 💪`,
  );
  process.exit(1);
}
console.log("\nTudo certo! ☕");
