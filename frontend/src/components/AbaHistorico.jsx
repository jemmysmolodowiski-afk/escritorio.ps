import { inputCss, labelCss } from "../styles/formulario";

const TIPO_INPUT = { dia: "date", mes: "month", ano: "number" };

export function AbaHistorico({
  demandas,
  equipe,
  filtros,
  onMudarFiltros,
  onLimparFiltros,
  renderCard,
}) {
  const mudar = (campo, valor) => onMudarFiltros({ ...filtros, [campo]: valor });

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
          <select
            value={filtros.responsavelId}
            onChange={(e) => mudar("responsavelId", e.target.value)}
            style={inputCss}
          >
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
          <select
            value={filtros.status}
            onChange={(e) => mudar("status", e.target.value)}
            style={inputCss}
          >
            <option value="">Todos</option>
            <option value="PENDENTE">Pendente</option>
            <option value="ATRASADA">Atrasada</option>
            <option value="CONCLUIDA">Concluída</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Período</label>
          <select
            value={filtros.tipoData}
            onChange={(e) => onMudarFiltros({ ...filtros, tipoData: e.target.value, valorData: "" })}
            style={inputCss}
          >
            <option value="dia">Por Dia</option>
            <option value="mes">Por Mês</option>
            <option value="ano">Por Ano</option>
          </select>
        </div>
        <div>
          <label style={labelCss}>Data</label>
          <input
            key={filtros.tipoData}
            type={TIPO_INPUT[filtros.tipoData]}
            placeholder={filtros.tipoData === "ano" ? "Ex: 2026" : undefined}
            value={filtros.valorData}
            onChange={(e) => mudar("valorData", e.target.value)}
            style={filtros.tipoData === "ano" ? { ...inputCss, width: "110px" } : inputCss}
          />
        </div>
        <button
          type="button"
          onClick={onLimparFiltros}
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
