"use client"; // Deve estar sempre na primeira linha, ele ativa o recurso do react no navergador, sem ele o código é interpretado como html e não funciona
import { useState } from "react"; // É o gancho (hook) que permite o componente "lembrar" das informações que o usuário digita, ou seja, o estado do componente
export default function LoginPage() {
  const [login, setLogin] = useState(""); // O estado do login, inicialmente vazio
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    // Função que é chamada quando o formulário é enviado
    e.preventDefault(); // Impede o comportamento padrão do formulário, que é recarregar a página
    setLoading(true); // Define o estado de carregamento como verdadeiro
    setError(""); // Limpa o estado de erro

    if (!login.trim() || !password.trim()) {
      setError("Preencha todos os campos");
      setLoading(false); // Define o estado de carregamento como falso
      return; // Sai da função
    }
    setTimeout(() => {
      // Simula uma requisição assíncrona, como uma chamada a uma API
      if (login === "admin" && password === "password") {
        alert("Login feito com sucesso!");
      } else {
        setError("Login ou senha incorretos");
      }
      setLoading(false); // Define o estado de carregamento como falso
    }, 1000);
  };
  function renderButtonText() {
    if (loading) {
      return "Carregando...";
    }
    return "Entrar";
  }

  return (
    <main>
      <section>
        <div>
          <h2>TimeOff</h2>
          <p>Sistema de Controle de Férias</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="login">Login</label>
            <input
              type="text"
              id="login"
              value={login}
              onChange={(e) => setLogin(e.target.value)} // Atualiza o estado do login quando o usuário digita
            />
          </div>
          <div>
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)} // Atualiza o estado da senha quando o usuário digita
            />
          </div>
          {error && <p>{error}</p>} {/* Exibe a mensagem de erro, se houver */}
          <div>
            <button type="submit" disabled={loading}>
              {" "}
              {
                // Desabilita o botão enquanto estiver carregando
                renderButtonText() // Exibe o texto do botão, que muda para "Carregando..." quando estiver carregando
              }
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
