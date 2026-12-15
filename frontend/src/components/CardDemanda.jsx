import { formatarDataBr } from "../utils/datas";

export function CardDemanda({ demanda, responsavelNome, onToggle, onEditar, onExcluir }) {
  const concluida = demanda.concluida === 1;
  const atrasada = !concluida && demanda.atrasada;
  const feitaEmAtraso = concluida && demanda.feitaEmAtraso === 1;

  let borda = "var(--azul-cobalto)";
  if (feitaEmAtraso || atrasada) borda = "var(--vermelho-vibrante)";
  else if (concluida) borda = "var(--verde-folhagem)";

  return (
    <div
      className="card"
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: "1rem",
        borderLeft: `5px solid ${borda}`,
        opacity: concluida ? 0.88 : 1,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem", flex: 1 }}>
        <input
          type="checkbox"
          checked={concluida}
          onChange={onToggle}
          style={{
            width: "20px",
            height: "20px",
            marginTop: "0.2rem",
            accentColor: "var(--verde-folhagem)",
            cursor: "pointer",
          }}
        />
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
            <strong
              style={{ fontSize: "1.05rem", textDecoration: concluida ? "line-through" : "none" }}
            >
              {demanda.titulo}
            </strong>
            {feitaEmAtraso && <span className="badge-atraso">Feita em atraso</span>}
            {atrasada && <span className="badge-atraso">Atrasada ({demanda.diasAtraso}d)</span>}
            {concluida && !feitaEmAtraso && (
              <span className="badge-concluida">Concluída no prazo</span>
            )}
          </div>
          {demanda.descricao && (
            <p style={{ fontSize: "0.9rem", color: "var(--preto-grafite)", marginTop: "0.25rem" }}>
              {demanda.descricao}
            </p>
          )}
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--marrom-galho)",
              marginTop: "0.4rem",
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            {demanda.clienteNome && (
              <span>
                Cliente: <strong>{demanda.clienteNome}</strong>
              </span>
            )}
            <span>
              Responsável: <strong>{responsavelNome}</strong>
            </span>
            <span>
              Prazo: <strong>{formatarDataBr(demanda.prazo)}</strong>
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.4rem" }}>
        {onEditar && (
          <button
            onClick={onEditar}
            style={{
              backgroundColor: "var(--azul-cobalto)",
              color: "#fff",
              padding: "0.35rem 0.7rem",
              fontSize: "0.8rem",
            }}
          >
            Editar
          </button>
        )}
        {onExcluir && (
          <button
            onClick={onExcluir}
            className="btn-perigo"
            style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}
          >
            Excluir
          </button>
        )}
      </div>
    </div>
  );
}
