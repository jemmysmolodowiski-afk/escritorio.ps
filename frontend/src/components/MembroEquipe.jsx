import { useState } from "react";
import { inputCss } from "../styles/formulario";

const PERMISSOES = [
  { campo: "podeCriar", label: "Criar" },
  { campo: "podeEditar", label: "Editar" },
  { campo: "podeExcluir", label: "Excluir" },
  { campo: "podeVerTodas", label: "Ver Todas" },
];

export function MembroEquipe({ membro, onSalvar, onPermissao, onRemover }) {
  const ehGerente = membro.perfil === "GERENTE";
  const [editando, setEditando] = useState(false);
  const [dados, setDados] = useState({ nome: membro.nome, email: membro.email });

  function abrirEdicao() {
    setDados({ nome: membro.nome, email: membro.email });
    setEditando(true);
  }

  async function salvar(e) {
    e.preventDefault();
    const ok = await onSalvar(membro, dados);
    if (ok) setEditando(false);
  }

  return (
    <div
      className="card"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
        borderLeft: ehGerente ? "4px solid var(--azul-cobalto)" : undefined,
      }}
    >
      {editando ? (
        <form onSubmit={salvar} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", flex: 1 }}>
          <input
            required
            aria-label="Nome"
            value={dados.nome}
            onChange={(e) => setDados({ ...dados, nome: e.target.value })}
            style={{ ...inputCss, flex: 1, minWidth: "150px" }}
          />
          <input
            required
            type="email"
            aria-label="E-mail"
            value={dados.email}
            onChange={(e) => setDados({ ...dados, email: e.target.value })}
            style={{ ...inputCss, flex: 1, minWidth: "200px" }}
          />
          <button type="submit" className="btn-sucesso">
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setEditando(false)}
            style={{ backgroundColor: "var(--marrom-galho)", color: "#fff" }}
          >
            Cancelar
          </button>
        </form>
      ) : (
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
          <div>
            <strong>{membro.nome}</strong>{" "}
            <span style={{ fontSize: "0.75rem", color: "var(--azul-cobalto)", fontWeight: 700 }}>
              ({ehGerente ? "GERENTE" : "EQUIPE"})
            </span>
            <div style={{ fontSize: "0.8rem", color: "var(--marrom-galho)" }}>{membro.email}</div>
          </div>
          <BotaoIcone titulo={`Editar ${membro.nome}`} cor="var(--azul-cobalto)" onClick={abrirEdicao}>
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </BotaoIcone>
        </div>
      )}

      {!editando && (
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.85rem", alignItems: "center" }}>
          {ehGerente ? (
            <span style={{ color: "var(--marrom-galho)", fontWeight: 600 }}>Acesso total</span>
          ) : (
            <>
              {PERMISSOES.map((p) => (
                <label key={p.campo} style={{ display: "flex", alignItems: "center", gap: "0.35rem", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={membro[p.campo] === 1}
                    onChange={() => onPermissao(membro, p.campo)}
                    style={{ width: "16px", height: "16px", accentColor: "var(--azul-cobalto)" }}
                  />
                  {p.label}
                </label>
              ))}
              <BotaoIcone titulo={`Remover ${membro.nome}`} cor="var(--vermelho-vibrante)" onClick={() => onRemover(membro)}>
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
              </BotaoIcone>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function BotaoIcone({ titulo, cor, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={titulo}
      aria-label={titulo}
      style={{ background: "none", border: "none", padding: "0.2rem", cursor: "pointer", color: cor, display: "flex" }}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}
