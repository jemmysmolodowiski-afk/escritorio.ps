export function EstadoCarregamento({ carregando, erro, onTentarDeNovo }) {
  if (erro) {
    return (
      <div
        className="card"
        style={{ textAlign: "center", borderLeft: "5px solid var(--vermelho-vibrante)" }}
      >
        <p style={{ fontWeight: 600, marginBottom: "0.75rem" }}>{erro}</p>
        <button onClick={onTentarDeNovo} className="btn-primario">
          Tentar novamente
        </button>
      </div>
    );
  }

  if (carregando) {
    return (
      <div className="card" style={{ textAlign: "center", color: "var(--marrom-galho)" }}>
        Carregando dados...
      </div>
    );
  }

  return null;
}
