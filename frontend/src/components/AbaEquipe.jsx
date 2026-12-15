import { inputCss, labelCss } from "../styles/formulario";
import { useState } from "react";
import { api } from "../services/api";

export function AbaEquipe({ equipe, onAtualizar, onNotificar }) {
  const [form, setForm] = useState({ nome: "", email: "", senha: "" });

  async function handleCriar(e) {
    e.preventDefault();
    try {
      await api.criarUsuario(form);
      setForm({ nome: "", email: "", senha: "" });
      onNotificar("sucesso", "Funcionária cadastrada!");
      onAtualizar();
    } catch (err) {
      onNotificar("erro", err.message);
    }
  }

  async function handlePermissao(membro, campo) {
    try {
      const novoValor = membro[campo] === 1 ? 0 : 1;
      await api.atualizarPermissoes(membro.id, {
        podeCriar: membro.podeCriar,
        podeEditar: membro.podeEditar,
        podeExcluir: membro.podeExcluir,
        podeVerTodas: membro.podeVerTodas,
        ativo: membro.ativo,
        [campo]: novoValor,
      });
      onNotificar("sucesso", `Permissão de ${membro.nome} atualizada.`);
      onAtualizar();
    } catch (err) {
      onNotificar("erro", err.message);
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: "1.35rem", marginBottom: "1rem" }}>
        Gestão da Equipe (Máx. 5 Usuários)
      </h2>
      {equipe.filter((m) => m.ativo === 1).length < 5 && (
        <form
          onSubmit={handleCriar}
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
            <label style={labelCss}>Nome da Funcionária</label>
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
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {equipe.map((m) => (
          <div
            key={m.id}
            className="card"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <strong>{m.nome}</strong>{" "}
              <span style={{ fontSize: "0.75rem", color: "var(--azul-cobalto)", fontWeight: 700 }}>
                ({m.perfil})
              </span>
              <div style={{ fontSize: "0.8rem", color: "var(--marrom-galho)" }}>{m.email}</div>
            </div>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.85rem" }}>
              {[
                { campo: "podeCriar", label: "Criar" },
                { campo: "podeEditar", label: "Editar" },
                { campo: "podeExcluir", label: "Excluir" },
                { campo: "podeVerTodas", label: "Ver Todas" },
              ].map((p) => (
                <label
                  key={p.campo}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    cursor: m.perfil === "GERENTE" ? "not-allowed" : "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    disabled={m.perfil === "GERENTE"}
                    checked={m[p.campo] === 1}
                    onChange={() => handlePermissao(m, p.campo)}
                    style={{ width: "16px", height: "16px", accentColor: "var(--azul-cobalto)" }}
                  />
                  {p.label}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
