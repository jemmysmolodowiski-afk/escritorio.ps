import { useState } from "react";
import { api, salvarToken } from "../services/api";
import { inputCss, labelCss } from "../styles/formulario";
import { Logo } from "./Logo";

const CONTAS_TESTE = [
  { nome: "Paulo Setúbal (Gerente)", email: "paulo@escritoriops.com.br", senha: "123456" },
  { nome: "Ana Clara (Funcionária)", email: "ana@escritoriops.com.br", senha: "123456" },
  { nome: "Beatriz Souza (Funcionária)", email: "beatriz@escritoriops.com.br", senha: "123456" },
  { nome: "Camila Lima (Funcionária)", email: "camila@escritoriops.com.br", senha: "123456" },
];

export function Login({ onLoginSucesso }) {
  const [email, setEmail] = useState("paulo@escritoriops.com.br");
  const [senha, setSenha] = useState("123456");
  const [erro, setErro] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    try {
      const res = await api.login({ email, senha });
      salvarToken(res.token);
      onLoginSucesso(res.usuario);
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        className="card"
        style={{ width: "100%", maxWidth: "440px", borderTop: "5px solid var(--azul-cobalto)" }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}
        >
          <Logo tamanho={44} />
          <h1 style={{ color: "var(--preto-grafite)", fontSize: "1.5rem" }}>Escritório PS</h1>
        </div>
        <p style={{ color: "var(--marrom-galho)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          Paulo Setúbal — Gestão Interna de Demandas
        </p>
        {erro && (
          <div
            style={{
              backgroundColor: "var(--vermelho-vibrante)",
              color: "#fff",
              padding: "0.6rem",
              borderRadius: "6px",
              marginBottom: "1rem",
              fontSize: "0.9rem",
            }}
          >
            {erro}
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <div>
            <label style={labelCss}>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputCss}
            />
          </div>
          <div>
            <label style={labelCss}>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              style={inputCss}
            />
          </div>
          <button
            type="submit"
            className="btn-primario"
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            Entrar no Sistema
          </button>
        </form>
        <div
          style={{
            marginTop: "1.5rem",
            paddingTop: "1rem",
            borderTop: "1px solid rgba(122, 106, 99, 0.25)",
          }}
        >
          <p
            style={{
              fontSize: "0.8rem",
              color: "var(--marrom-galho)",
              marginBottom: "0.5rem",
              fontWeight: 600,
            }}
          >
            Acesso rápido (Teste):
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {CONTAS_TESTE.map((c) => (
              <button
                key={c.email}
                type="button"
                onClick={() => {
                  setEmail(c.email);
                  setSenha(c.senha);
                }}
                style={{
                  textAlign: "left",
                  padding: "0.45rem 0.7rem",
                  fontSize: "0.8rem",
                  backgroundColor: "var(--branco-gelo)",
                  color: "var(--preto-grafite)",
                  border: "1px solid rgba(122, 106, 99, 0.3)",
                }}
              >
                {c.nome}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
