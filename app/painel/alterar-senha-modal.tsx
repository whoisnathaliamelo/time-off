"use client";
import { useRef, useState, useEffect } from "react";
import { KeyRound, X } from "lucide-react";
import "./solicitacao-ferias-modal.css"; // reutiliza os estilos sfm-*

type Props = {
    aberto: boolean;
    onFechar: () => void;
}

export default function AlterarSenhaModal({ aberto, onFechar }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState(false);
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (aberto && !dialog.open) dialog.showModal();
      if (!aberto && dialog.open) dialog.close();
    }, [aberto]);
    function handleFechar() {
    setSenhaAtual("");
    setNovaSenha("");
    setConfirmar("");
    setErro("");
    setSucesso(false);
    onFechar();
  }
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (novaSenha.length < 6) {
      setErro("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (novaSenha !== confirmar) {
      setErro("A confirmação não bate com a nova senha.");
      return;
    }
    setCarregando(true);
    try {
      const res = await fetch("/api/auth/perfil/senha", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senhaAtual, novaSenha }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErro(data.error ?? "Erro ao alterar senha.");
      } else {
        setSucesso(true);
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }
  return (
    <dialog ref={dialogRef} className="sfm-dialog" onClose={handleFechar}>
      <div className="sfm-panel">
        {/* Cabeçalho */}
        <div className="sfm-header">
          <div className="sfm-header-title">
            <div className="sfm-header-icon">
              <KeyRound size={18} />
            </div>
            <h2 className="sfm-title">Alterar Senha</h2>
          </div>
          <button className="sfm-close" onClick={handleFechar} title="Fechar">
            <X size={16} />
          </button>
        </div>
        {/* Corpo */}
        {sucesso ? (
          <div className="sfm-form">
            <p style={{ color: "var(--text-primary)", textAlign: "center", margin: "16px 0" }}>
              ✅ Senha alterada com sucesso!
            </p>
            <div className="sfm-footer">
              <button className="sfm-btn sfm-btn--primary" onClick={handleFechar}>
                Fechar
              </button>
            </div>
          </div>
        ) : (
          <form className="sfm-form" onSubmit={handleSubmit}>
            <div className="sfm-field">
              <label className="sfm-label" htmlFor="senha-atual">Senha atual</label>
              <input
                id="senha-atual"
                className="sfm-input"
                type="password"
                placeholder="Digite sua senha atual"
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                required
              />
            </div>
            <div className="sfm-field">
              <label className="sfm-label" htmlFor="nova-senha">Nova senha</label>
              <input
                id="nova-senha"
                className="sfm-input"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
              />
            </div>
            <div className="sfm-field">
              <label className="sfm-label" htmlFor="confirmar-senha">Confirmar nova senha</label>
              <input
                id="confirmar-senha"
                className="sfm-input"
                type="password"
                placeholder="Repita a nova senha"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                required
              />
            </div>
            {erro && <p className="sfm-error">{erro}</p>}
            <div className="sfm-footer">
              <button
                type="button"
                className="sfm-btn sfm-btn--secondary"
                onClick={handleFechar}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="sfm-btn sfm-btn--primary"
                disabled={carregando}
              >
                {carregando ? "Salvando..." : "Salvar senha"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}