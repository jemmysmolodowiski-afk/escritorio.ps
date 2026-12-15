import { inputCss, labelCss } from "../styles/formulario";

export function ModalDemanda({ editando, form, setForm, equipe, onSalvar, onFechar }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(26, 29, 36, 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        zIndex: 50,
      }}
    >
      <div
        className="card"
        style={{ width: "100%", maxWidth: "480px", borderTop: "4px solid var(--azul-cobalto)" }}
      >
        <h3 style={{ marginBottom: "1rem" }}>{editando ? "Editar Demanda" : "Nova Demanda"}</h3>
        <form
          onSubmit={onSalvar}
          style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}
        >
          <div>
            <label style={labelCss}>Título da Demanda *</label>
            <input
              type="text"
              required
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              style={inputCss}
            />
          </div>
          <div>
            <label style={labelCss}>Cliente / Processo</label>
            <input
              type="text"
              value={form.clienteNome}
              onChange={(e) => setForm({ ...form, clienteNome: e.target.value })}
              style={inputCss}
            />
          </div>
          <div>
            <label style={labelCss}>Descrição</label>
            <textarea
              rows={3}
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              style={inputCss}
            />
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <div style={{ flex: 1 }}>
              <label style={labelCss}>Prazo *</label>
              <input
                type="date"
                required
                value={form.prazo}
                onChange={(e) => setForm({ ...form, prazo: e.target.value })}
                style={inputCss}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelCss}>Responsável</label>
              <select
                value={form.responsavelId}
                onChange={(e) => setForm({ ...form, responsavelId: Number(e.target.value) })}
                style={inputCss}
              >
                {equipe.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
              marginTop: "0.5rem",
            }}
          >
            <button
              type="button"
              onClick={onFechar}
              style={{
                backgroundColor: "var(--marrom-galho)",
                color: "#fff",
                padding: "0.6rem 1rem",
              }}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-sucesso">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
