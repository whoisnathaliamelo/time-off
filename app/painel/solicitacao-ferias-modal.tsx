"use client";
import "./solicitacao-ferias-modal.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { X, CalendarRange, Send } from "lucide-react";

// ---- Tipos ------------------------------------------------

export type TipoSolicitacao = "ferias" | "folga";

export interface DadosSolicitacao {
  tipo: TipoSolicitacao;
  dataInicio: string; // "YYYY-MM-DD"
  dataFim: string;    // "YYYY-MM-DD"
  dias: number;
  observacao: string;
}

interface Props {
  /** Controla visibilidade do modal */
  aberto: boolean;
  /** Chamada ao fechar (botão ✕ ou clique no backdrop) */
  onFechar: () => void;
  /**
   * Chamada ao confirmar o envio.
   * Recebe os dados preenchidos — implemente aqui o POST para a API.
   */
  onEnviar: (dados: DadosSolicitacao) => void;
}

// ---- Helpers ----------------------------------------------

/** Diferença em dias corridos entre duas datas (inclusive) */
function calcularDias(inicio: string, fim: string): number {
  if (!inicio || !fim) return 0;
  const a = new Date(inicio);
  const b = new Date(fim);
  if (b < a) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1;
}

/** Data de hoje no formato "YYYY-MM-DD" para o atributo min */
function hoje(): string {
  return new Date().toISOString().split("T")[0];
}

// ---- Componente -------------------------------------------

export default function SolicitacaoFeriasModal({
  aberto,
  onFechar,
  onEnviar,
}: Props) {
  const [tipo, setTipo] = useState<TipoSolicitacao>("ferias");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);

  // Abre / fecha o <dialog> nativo conforme a prop `aberto`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (aberto) {
      // Reseta o formulário ao abrir
      setTipo("ferias");
      setDataInicio("");
      setDataFim("");
      setObservacao("");
      setErro("");
      setEnviando(false);
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [aberto]);

  // Fecha ao pressionar Escape (comportamento nativo do <dialog>)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = () => onFechar();
    dialog.addEventListener("cancel", handler);
    return () => dialog.removeEventListener("cancel", handler);
  }, [onFechar]);

  const diasSelecionados = useMemo(
    () => calcularDias(dataInicio, dataFim),
    [dataInicio, dataFim]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!dataInicio || !dataFim) {
      setErro("Selecione as datas de início e fim.");
      return;
    }
    if (new Date(dataFim) < new Date(dataInicio)) {
      setErro("A data de fim não pode ser anterior à data de início.");
      return;
    }

    if (diasSelecionados === 0) {
      setErro("O período selecionado não tem dias válidos.");
      return;
    }

setErro("");
setEnviando(true);

try {
  // Chama a API que acabamos de criar
  const response = await fetch("/api/auth/solicitacoes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tipo,
      dataInicio,
      dataFim,
      dias:       diasSelecionados,
      observacao,
    }),
  });

  if (!response.ok) {
    // Se a API retornou erro, mostra a mensagem
    const data = await response.json();
    setErro(data.error || "Erro ao enviar solicitação.");
    setEnviando(false);
    return; // para aqui, não fecha o modal
  }

  // Sucesso! Avisa o componente pai (PainelPage) que deu certo
  onEnviar({ tipo, dataInicio, dataFim, dias: diasSelecionados, observacao });

} catch {
  setErro("Erro de conexão. Tente novamente.");
} finally {
  setEnviando(false);
}

  }

  // Fecha ao clicar no backdrop (área fora do dialog)
  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onFechar();
  }

  const labelTipo = tipo === "ferias" ? "Férias" : "Folga";

  return (
    <dialog
      ref={dialogRef}
      className="sfm-dialog"
      onClick={handleBackdropClick}
      aria-label="Solicitar Férias"
    >
      <div className="sfm-panel">
        {/* Cabeçalho */}
        <header className="sfm-header">
          <div className="sfm-header-title">
            <span className="sfm-header-icon">
              <CalendarRange size={20} />
            </span>
            <h2 className="sfm-title">Solicitar {labelTipo}</h2>
          </div>
          <button
            className="sfm-close"
            onClick={onFechar}
            aria-label="Fechar"
            type="button"
          >
            <X size={18} />
          </button>
        </header>

        {/* Formulário */}
        <form className="sfm-form" onSubmit={handleSubmit} noValidate>
          {/* Tipo */}
          <fieldset className="sfm-fieldset">
            <legend className="sfm-legend">Tipo de solicitação</legend>
            <div className="sfm-type-group">
              <label
                className={`sfm-type-option ${tipo === "ferias" ? "sfm-type-option--active" : ""}`}
              >
                <input
                  type="radio"
                  name="tipo"
                  value="ferias"
                  checked={tipo === "ferias"}
                  onChange={() => setTipo("ferias")}
                />
                🌴 Férias
              </label>
              <label
                className={`sfm-type-option ${tipo === "folga" ? "sfm-type-option--active" : ""}`}
              >
                <input
                  type="radio"
                  name="tipo"
                  value="folga"
                  checked={tipo === "folga"}
                  onChange={() => setTipo("folga")}
                />
                ☀️ Folga
              </label>
            </div>
          </fieldset>

          {/* Datas */}
          <div className="sfm-dates-row">
            <div className="sfm-field">
              <label htmlFor="sfm-inicio" className="sfm-label">
                Data de início
              </label>
              <input
                id="sfm-inicio"
                type="date"
                className="sfm-input"
                min={hoje()}
                value={dataInicio}
                onChange={(e) => {
                  setDataInicio(e.target.value);
                  if (dataFim && e.target.value > dataFim) setDataFim("");
                  setErro("");
                }}
              />
            </div>

            <div className="sfm-field">
              <label htmlFor="sfm-fim" className="sfm-label">
                Data de fim
              </label>
              <input
                id="sfm-fim"
                type="date"
                className="sfm-input"
                min={dataInicio || hoje()}
                value={dataFim}
                onChange={(e) => {
                  setDataFim(e.target.value);
                  setErro("");
                }}
              />
            </div>
          </div>

          {/* Contador de dias */}
          {diasSelecionados > 0 && (
            <div className="sfm-days-counter sfm-days-counter--ok">
              {diasSelecionados} dia{diasSelecionados > 1 ? "s" : ""} selecionado
              {diasSelecionados > 1 ? "s" : ""}
            </div>
          )}
          {/* Observação */}
          <div className="sfm-field">
            <label htmlFor="sfm-obs" className="sfm-label">
              Observação <span className="sfm-optional">(opcional)</span>
            </label>
            <textarea
              id="sfm-obs"
              className="sfm-textarea"
              rows={3}
              placeholder="Ex: viagem de família, consulta médica…"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              maxLength={300}
            />
            <span className="sfm-char-count">{observacao.length}/300</span>
          </div>

          {/* Mensagem de erro */}
          {erro && (
            <p className="sfm-error" role="alert">
              {erro}
            </p>
          )}

          {/* Rodapé */}
          <div className="sfm-footer">
            <button
              type="button"
              className="sfm-btn sfm-btn--secondary"
              onClick={onFechar}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="sfm-btn sfm-btn--primary"
              disabled={enviando}
            >
              <Send size={15} />
              {enviando ? "Enviando…" : "Enviar solicitação"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
