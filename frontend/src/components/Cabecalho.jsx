import { Logo } from "./Logo";

const ABAS = [
  { id: "demandas", nome: "Painel de Demandas" },
  { id: "historico", nome: "Histórico e Filtros" },
  { id: "equipe", nome: "Equipe e Permissões", soGerente: true },
];

export function Cabecalho({ usuario, aba, onTrocarAba, onSair }) {
  const ehGerente = usuario.perfil === "GERENTE";

  return (
    <header
      style={{
        backgroundColor: "var(--preto-grafite)",
        color: "var(--branco-gelo)",
        padding: "1rem 1.5rem",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <Logo tamanho={34} />
        <strong style={{ fontSize: "1.2rem" }}>ESCRITÓRIO PS</strong>
      </div>
      <nav style={{ display: "flex", gap: "0.5rem" }}>
        {ABAS.filter((a) => !a.soGerente || ehGerente).map((a) => (
          <button key={a.id} onClick={() => onTrocarAba(a.id)} style={abaCss(aba === a.id)}>
            {a.nome}
          </button>
        ))}
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.9rem" }}>
        <span>
          Olá, <strong>{usuario.nome}</strong>
        </span>
        <button
          onClick={onSair}
          style={{
            backgroundColor: "var(--marrom-galho)",
            color: "#fff",
            padding: "0.4rem 0.8rem",
            fontSize: "0.8rem",
          }}
        >
          Sair
        </button>
      </div>
    </header>
  );
}

const abaCss = (ativa) => ({
  backgroundColor: ativa ? "var(--azul-cobalto)" : "transparent",
  color: "var(--branco-gelo)",
  padding: "0.5rem 0.9rem",
  fontSize: "0.88rem",
  border: ativa ? "none" : "1px solid rgba(242, 244, 247, 0.25)",
});
