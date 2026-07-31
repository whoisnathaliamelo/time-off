"use client"; // Deve estar sempre na primeira linha, ele ativa o recurso do react no navergador, sem ele o código é interpretado como html e não funciona
import "./login.css";
import { CalendarDays, LogIn } from "lucide-react";
import { useState } from "react"; // É o gancho (hook) que permite o componente "lembrar" das informações que o usuário digita, ou seja, o estado do componente
import {useRouter} from 'next/navigation'
export default function LoginPage() {
  const router = useRouter()
  const [login, setLogin] = useState(""); // O estado do login, inicialmente vazio
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!login.trim() || !password.trim()) {
      setError("Preencha todos os campos");
      setLoading(false);
      return;
    }

    try {
      // Chama a nossa API de autenticação
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ login, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Redireciona conforme o papel do usuário
        if (data.role === "ADMIN") {
          router.push('/dashboard');
        } else {
          router.push('/painel');
        }
      } else {
        // Se a API retornou erro (ex: 401), pegamos a mensagem
        const data = await response.json();
        setError(data.error || "Erro ao fazer login");
        setLoading(false);
      }
    } catch (err) {
      setError("Ocorreu um erro ao conectar com o servidor");
      setLoading(false);
    }
  };

  function renderButtonText() {
    if (loading) {
      return "Carregando...";
    }
    return "Entrar";
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-header">
          <h2 className="login-title">
            <CalendarDays size={28} />
            TimeOff
          </h2>

          <p className="login-subtitle">Sistema de Controle de Férias</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login">Login</label>
            <input
              type="text"
              id="login"
              value={login}
              placeholder="seu@email.com"
              onChange={(e) => setLogin(e.target.value)} // Atualiza o estado do login quando o usuário digita
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)} // Atualiza o estado da senha quando o usuário digita
            />
          </div>
          {error && <p className="login-error">{error}</p>} 
          <div className="form-group">
              <button className="login-button" type="submit" disabled={loading}>
                <LogIn size={18} />
                {renderButtonText()}
              </button>
          </div>
        </form>
      </section>
    </main>
  );
}
