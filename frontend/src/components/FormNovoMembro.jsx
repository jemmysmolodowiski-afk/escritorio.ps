import { useState } from "react";
import { inputCss, labelCss } from "../styles/formulario";

const FORM_VAZIO = { nome: "", email: "", senha: "" };

export function FormNovoMembro({ onCadastrar }) {
  const [form, setForm] = useState(FORM_VAZIO);

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCadastrar(form);
    if (ok) setForm(FORM_VAZIO);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card"
      style={{
        marginBottom: "1.5rem",
        display: "flex",
        gap: "0.75rem",
        flexWrap: "wrap",
        alignItems: "flex-end",
      }}
    >
      <div style={{ flex: 1, minWidth: "180px" }}>
        <label style={labelCss}>Nome</label>
        <input
          type="text"
          required
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
          style={inputCss}
        />
      </div>
      <div style={{ flex: 1, minWidth: "180px" }}>
        <label style={labelCss}>E-mail</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          style={inputCss}
        />
      </div>
      <div style={{ width: "150px" }}>
        <label style={labelCss}>Senha Inicial</label>
        <input
          type="password"
          minLength={8}
          placeholder="Mín. 8 caracteres"
          required
          value={form.senha}
          onChange={(e) => setForm({ ...form, senha: e.target.value })}
          style={inputCss}
        />
      </div>
      <button type="submit" className="btn-sucesso">
        + Cadastrar
      </button>
    </form>
  );
}
