import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Share2, X } from "lucide-react";

import type { DadosDoCartao } from "./cartao";

/**
 * O botão "Compartilhar" e a janelinha com a imagem pronta.
 *
 * No celular, abre a folha de compartilhar do sistema (WhatsApp, status,
 * Instagram…) já com a imagem e o texto. No computador, a imagem pode ser
 * copiada e colada no WhatsApp Web, ou baixada.
 */

const LINK = "https://estudos.unidunedev.workers.dev/encomenda";

function textoDe(dados: DadosDoCartao): string {
  if (dados.tipo === "bolo") {
    return `🎂 Saiu do forno! Terminei minha encomenda de ${dados.destino} no Café de Estudos da Unidunedev: ${dados.semanas} semanas, ${dados.dias} dias de estudo. Faça a sua: ${LINK}`;
  }
  return `🫙 Semana ${dados.semana} de ${dados.semanas} da minha encomenda de ${dados.destino} no Café de Estudos: pote ${Math.round(dados.estado.nivel * 100)}% cheio e ${dados.estado.sequencia} dias seguidos. Bora estudar junto? ${LINK}`;
}

export function BotaoCompartilhar({
  dados,
  texto = "Compartilhar",
  discreto = false,
}: {
  dados: DadosDoCartao;
  texto?: string;
  discreto?: boolean;
}) {
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <button
        type="button"
        className={discreto ? "encomenda-compartilhar-discreto" : "botao encomenda-compartilhar"}
        onClick={() => setAberta(true)}
      >
        <Share2 size={discreto ? 14 : 16} /> {texto}
      </button>
      {aberta && <JanelaCompartilhar dados={dados} onFechar={() => setAberta(false)} />}
    </>
  );
}

function JanelaCompartilhar({ dados, onFechar }: { dados: DadosDoCartao; onFechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [imagem, setImagem] = useState<{ blob: Blob; url: string } | null>(null);
  const [erro, setErro] = useState(false);
  const [copiou, setCopiou] = useState<"imagem" | "texto" | null>(null);
  const texto = textoDe(dados);
  const nomeDoArquivo = dados.tipo === "bolo" ? "meu-bolo.png" : "meu-pote.png";

  // O cartão só é redesenhado quando os dados mudam de verdade.
  const chave = JSON.stringify(dados);
  useEffect(() => {
    if (!janela.current?.open) janela.current?.showModal();
    let url = "";
    import("./cartao")
      .then(({ pngDoCartao }) => pngDoCartao(JSON.parse(chave) as DadosDoCartao))
      .then((blob) => {
        url = URL.createObjectURL(blob);
        setImagem({ blob, url });
      })
      .catch(() => setErro(true));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [chave]);

  const arquivo = imagem ? new File([imagem.blob], nomeDoArquivo, { type: "image/png" }) : null;
  const podeCompartilhar =
    arquivo !== null &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [arquivo] });
  const podeCopiar = typeof ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write);

  async function compartilhar() {
    if (!arquivo) return;
    try {
      await navigator.share({ files: [arquivo], text: texto });
    } catch {
      // A pessoa fechou a folha de compartilhar: tudo bem.
    }
  }

  async function copiarImagem() {
    if (!imagem) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": imagem.blob })]);
      setCopiou("imagem");
    } catch {
      setErro(true);
    }
  }

  async function copiarTexto() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiou("texto");
    } catch {
      // Sem área de transferência: o texto continua visível para copiar à mão.
    }
  }

  return (
    <dialog
      ref={janela}
      className="compartilhar-janela"
      aria-labelledby="compartilhar-titulo"
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) janela.current?.close();
      }}
    >
      <div className="compartilhar-conteudo">
        <header>
          <h2 id="compartilhar-titulo">
            {dados.tipo === "bolo" ? "Mostra esse bolo pra galera" : "Mostra o seu pote pra galera"}
          </h2>
          <button
            type="button"
            className="compartilhar-fechar"
            aria-label="Fechar"
            onClick={() => janela.current?.close()}
          >
            <X size={20} />
          </button>
        </header>

        <div className="compartilhar-previa">
          {imagem ? (
            <img src={imagem.url} alt="Cartão para compartilhar" width={1080} height={1350} />
          ) : erro ? (
            <p>Não deu para montar a imagem neste navegador.</p>
          ) : (
            <span className="compartilhar-assando">Assando a imagem…</span>
          )}
        </div>

        <div className="compartilhar-acoes">
          {podeCompartilhar && (
            <button
              type="button"
              className="botao encomenda-botao"
              onClick={() => void compartilhar()}
            >
              <Share2 size={16} /> Compartilhar
            </button>
          )}
          {podeCopiar && (
            <button
              type="button"
              className="botao compartilhar-secundario"
              disabled={!imagem}
              onClick={() => void copiarImagem()}
            >
              {copiou === "imagem" ? <Check size={16} /> : <Copy size={16} />}{" "}
              {copiou === "imagem" ? "Copiada! Cole no WhatsApp" : "Copiar imagem"}
            </button>
          )}
          {imagem && (
            <a className="botao compartilhar-secundario" href={imagem.url} download={nomeDoArquivo}>
              <Download size={16} /> Baixar
            </a>
          )}
        </div>

        <div className="compartilhar-texto">
          <p>{texto}</p>
          <button type="button" onClick={() => void copiarTexto()}>
            {copiou === "texto" ? "Texto copiado" : "Copiar texto"}
          </button>
        </div>
        {!podeCompartilhar && (
          <small className="compartilhar-dica">
            No computador: copie a imagem e cole (Ctrl+V) na conversa do grupo no WhatsApp Web.
          </small>
        )}
      </div>
    </dialog>
  );
}
