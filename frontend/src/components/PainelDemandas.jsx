export function PainelDemandas({ demandas, podeCriar, onNovaDemanda, renderCard }) {
  const ativas = demandas.filter((d) => d.concluida === 0);
  const concluidas = demandas.filter((d) => d.concluida === 1);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.25rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.35rem" }}>Demandas em Aberto ({ativas.length})</h2>
          <p style={{ fontSize: "0.85rem", color: "var(--marrom-galho)" }}>
            Marque a caixa de seleção ao concluir uma tarefa.
          </p>
        </div>
        {podeCriar && (
          <button onClick={onNovaDemanda} className="btn-primario">
            + Nova Demanda
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {ativas.length === 0 ? (
          <div className="card" style={{ textAlign: "center", color: "var(--marrom-galho)" }}>
            Nenhuma demanda pendente no momento.
          </div>
        ) : (
          ativas.map(renderCard)
        )}
      </div>

      {concluidas.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h3 style={{ fontSize: "1.1rem", color: "var(--verde-floresta)", marginBottom: "0.75rem" }}>
            Concluídas ({concluidas.length})
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {concluidas.map(renderCard)}
          </div>
        </div>
      )}
    </div>
  );
}
