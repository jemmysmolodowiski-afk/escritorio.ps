import { inputCss, labelCss } from "../styles/formulario";

export function AbaHistorico({
  demandas,
  equipe,
  fResp,
  setFResp,
  fStatus,
  setFStatus,
  fTipoData,
  setFTipoData,
  fValorData,
  setFValorData,
  renderCard,
}) {
  return (
    <div>
      <h2 style={{ fontSize: "1.35rem", marginBottom: "1rem" }}>Histórico de Demandas</h2>
      <div
        className="card"
        style={{
          marginBottom: "1.25rem",
          display: "flex",
          gap: "1rem",
          flexWrap: "wrap",
          alignItems: "flex-end",
        }}
      >
        <div>
          <label style={labelCss}>Responsável</label>
          <select value={fResp} onChange={(e) => setFResp(e.target.value)} style={inputCss}>
            <option value="">Todos</option>
            {equipe.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelCss}>Status</label>
          <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} style={inputCss}>
            <option value="">Todos</option>
            <option value="PENDENTE">Pendente</option>
            <option value="ATRASADA">Atrasada</option>
            <option value="CONCLUIDA">Concluída</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Período</label>
          <select
            value={fTipoData}
            onChange={(e) => {
              setFTipoData(e.target.value);
              setFValorData("");
            }}
            style={inputCss}
          >
            <option value="dia">Por Dia</option>
            <option value="mes">Por Mês</option>
            <option value="ano">Por Ano</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Data</label>
          {fTipoData === "dia" && (
            <input
              type="date"
              value={fValorData}
              onChange={(e) => setFValorData(e.target.value)}
              style={inputCss}
            />
          )}
          {fTipoData === "mes" && (
            <input
              type="month"
              value={fValorData}
              onChange={(e) => setFValorData(e.target.value)}
              style={inputCss}
            />
          )}
          {fTipoData === "ano" && (
            <input
              type="number"
              placeholder="Ex: 2026"
              value={fValorData}
              onChange={(e) => setFValorData(e.target.value)}
              style={{ ...inputCss, width: "110px" }}
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setFResp("");
            setFStatus("");
            setFValorData("");
          }}
          style={{ backgroundColor: "var(--marrom-galho)", color: "#fff", padding: "0.55rem 1rem" }}
        >
          Limpar Filtros
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {demandas.length === 0 ? (
          <div className="card" style={{ textAlign: "center", color: "var(--marrom-galho)" }}>
            Nenhuma demanda encontrada para os filtros.
          </div>
        ) : (
          demandas.map(renderCard)
        )}
      </div>
    </div>
  );
}
