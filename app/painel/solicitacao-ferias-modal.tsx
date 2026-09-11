"use client";
import "./solicitacao-ferias-modal.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { X, CalendarRange, Send } from "lucide-react";

export type TipoSolicitacao = "ferias" | "folga";

export interface DadosSolicitacao {
  tipo: TipoSolicitacao;
  dataInicio: string; 
  dataFim: string;    
  dias: number;
  observacao: string;
}

interface Props {
  aberto: boolean;
  onFechar: () => void;
  onEnviar: (dados: DadosSolicitacao) => void;
}

function calcularDias(inicio: string, fim: string): number {
  if (!inicio || !fim) return 0;
  const a = new Date(inicio);
  const b = new Date(fim);
  if (b < a) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1;
}

function hoje(): string {
  return new Date().toISOString().split("T")[0];
}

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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (aberto) {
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
    const data = await response.json();
    setErro(data.error || "Erro ao enviar solicitação.");
    setEnviando(false);
    return; 
  }

  onEnviar({ tipo, dataInicio, dataFim, dias: diasSelecionados, observacao });

} catch {
  setErro("Erro de conexão. Tente novamente.");
} finally {
  setEnviando(false);
}

  }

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
        <form className="sfm-form" onSubmit={handleSubmit} noValidate>
       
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

         
          {diasSelecionados > 0 && (
            <div className="sfm-days-counter sfm-days-counter--ok">
              {diasSelecionados} dia{diasSelecionados > 1 ? "s" : ""} selecionado
              {diasSelecionados > 1 ? "s" : ""}
            </div>
          )}
          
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

          
          {erro && (
            <p className="sfm-error" role="alert">
              {erro}
            </p>
          )}

          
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
