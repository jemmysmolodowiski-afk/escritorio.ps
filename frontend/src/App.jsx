import { useState, useEffect, useCallback } from "react";
import { api, obterToken, removerToken } from "./services/api";
import { hojeLocal } from "./utils/datas";
import { Logo } from "./components/Logo";
import { Login } from "./components/Login";
import { CardDemanda } from "./components/CardDemanda";
import { AbaEquipe } from "./components/AbaEquipe";
import { AbaHistorico } from "./components/AbaHistorico";
import { ModalDemanda } from "./components/ModalDemanda";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(() => Boolean(obterToken()));
  const [aba, setAba] = useState("demandas");
  const [demandas, setDemandas] = useState([]);
  const [equipe, setEquipe] = useState([]);
  const [aviso, setAviso] = useState({ tipo: "", texto: "" });

  const [fResp, setFResp] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fTipoData, setFTipoData] = useState("mes");
  const [fValorData, setFValorData] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    clienteNome: "",
    prazo: "",
    responsavelId: "",
  });

  const notificar = (tipo, texto) => {
    setAviso({ tipo, texto });
    setTimeout(() => setAviso({ tipo: "", texto: "" }), 4000);
  };

  useEffect(() => {
    if (!obterToken()) return;
    api
      .perfilAtual()
      .then((res) => setUsuario(res.usuario))
      .catch(() => removerToken())
      .finally(() => setCarregando(false));
  }, []);

  const carregar = useCallback(async () => {
    if (!usuario) return;
    try {
      const params = new URLSearchParams();
      if (aba === "historico") {
        if (fResp) params.append("responsavelId", fResp);
        if (fStatus) params.append("status", fStatus);
        if (fValorData) params.append(fTipoData, fValorData);
      }
      const [listaD, listaE] = await Promise.all([
        api.listarDemandas(params.toString()),
        api.listarUsuarios(),
      ]);
      setDemandas(listaD);
      setEquipe(listaE);
    } catch (err) {
      notificar("erro", err.message);
    }
  }, [usuario, aba, fResp, fStatus, fTipoData, fValorData]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function sair() {
    removerToken();
    setUsuario(null);
    setAba("demandas");
  }

  async function alternar(id) {
    try {
      await api.alternarConclusao(id);
      carregar();
    } catch (err) {
      notificar("erro", err.message);
    }
  }

  function abrirCriar() {
    setEditando(null);
    setForm({
      titulo: "",
      descricao: "",
      clienteNome: "",
      prazo: hojeLocal(),
      responsavelId: usuario.id,
    });
    setModalAberto(true);
  }

  function abrirEditar(d) {
    setEditando(d);
    setForm({
      titulo: d.titulo,
      descricao: d.descricao || "",
      clienteNome: d.clienteNome || "",
      prazo: d.prazo,
      responsavelId: d.responsavelId,
    });
    setModalAberto(true);
  }

  async function salvarDemanda(e) {
    e.preventDefault();
    try {
      if (editando) {
        await api.editarDemanda(editando.id, form);
        notificar("sucesso", "Demanda atualizada!");
      } else {
        await api.criarDemanda(form);
        notificar("sucesso", "Demanda criada!");
      }
      setModalAberto(false);
      carregar();
    } catch (err) {
      notificar("erro", err.message);
    }
  }

  async function excluir(id) {
    if (!window.confirm("Excluir esta demanda?")) return;
    try {
      await api.excluirDemanda(id);
      notificar("sucesso", "Demanda excluída.");
      carregar();
    } catch (err) {
      notificar("erro", err.message);
    }
  }

  if (carregando)
    return <div style={{ padding: "2rem", textAlign: "center" }}>Carregando Escritório PS...</div>;
  if (!usuario) return <Login onLoginSucesso={setUsuario} />;

  const ehGerente = usuario.perfil === "GERENTE";
  const podeCriar = ehGerente || usuario.podeCriar === 1;
  const podeEditar = ehGerente || usuario.podeEditar === 1;
  const podeExcluir = ehGerente || usuario.podeExcluir === 1;
  const mapaNomes = Object.fromEntries(equipe.map((m) => [m.id, m.nome]));
  const ativas = demandas.filter((d) => d.concluida === 0);
  const concluidas = demandas.filter((d) => d.concluida === 1);
  const equipeAtiva = equipe.filter((m) => m.ativo === 1);

  const renderCard = (d) => (
    <CardDemanda
      key={d.id}
      demanda={d}
      responsavelNome={mapaNomes[d.responsavelId] || `#${d.responsavelId}`}
      onToggle={() => alternar(d.id)}
      onEditar={podeEditar ? () => abrirEditar(d) : null}
      onExcluir={podeExcluir ? () => excluir(d.id) : null}
    />
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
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
          <span style={{ marginLeft: "0.75rem", fontSize: "0.85rem", opacity: 0.8 }}>
            Paulo Setúbal
          </span>
        </div>
        <nav style={{ display: "flex", gap: "0.5rem" }}>
          <button onClick={() => setAba("demandas")} style={abaCss(aba === "demandas")}>
            Painel de Demandas
          </button>
          <button onClick={() => setAba("historico")} style={abaCss(aba === "historico")}>
            Histórico e Filtros
          </button>
          {ehGerente && (
            <button onClick={() => setAba("equipe")} style={abaCss(aba === "equipe")}>
              Equipe e Permissões
            </button>
          )}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.9rem" }}>
          <span>
            Olá, <strong>{usuario.nome}</strong>
          </span>
          <button
            onClick={sair}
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

      <main
        style={{ flex: 1, maxWidth: "1100px", width: "100%", margin: "0 auto", padding: "1.5rem" }}
      >
        {aviso.texto && (
          <div
            style={{
              backgroundColor:
                aviso.tipo === "erro" ? "var(--vermelho-vibrante)" : "var(--verde-folhagem)",
              color: "#fff",
              padding: "0.75rem 1rem",
              borderRadius: "6px",
              marginBottom: "1rem",
              fontWeight: 600,
            }}
          >
            {aviso.texto}
          </div>
        )}

        {aba === "demandas" && (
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
                <button onClick={abrirCriar} className="btn-primario">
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
                <h3
                  style={{
                    fontSize: "1.1rem",
                    color: "var(--verde-floresta)",
                    marginBottom: "0.75rem",
                  }}
                >
                  Concluídas ({concluidas.length})
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {concluidas.map(renderCard)}
                </div>
              </div>
            )}
          </div>
        )}

        {aba === "historico" && (
          <AbaHistorico
            demandas={demandas}
            equipe={equipe}
            fResp={fResp}
            setFResp={setFResp}
            fStatus={fStatus}
            setFStatus={setFStatus}
            fTipoData={fTipoData}
            setFTipoData={setFTipoData}
            fValorData={fValorData}
            setFValorData={setFValorData}
            renderCard={renderCard}
          />
        )}

        {aba === "equipe" && ehGerente && (
          <AbaEquipe equipe={equipe} onAtualizar={carregar} onNotificar={notificar} />
        )}
      </main>

      {modalAberto && (
        <ModalDemanda
          editando={editando}
          form={form}
          setForm={setForm}
          equipe={equipeAtiva}
          onSalvar={salvarDemanda}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </div>
  );
}

const abaCss = (ativa) => ({
  backgroundColor: ativa ? "var(--azul-cobalto)" : "transparent",
  color: "var(--branco-gelo)",
  padding: "0.5rem 0.9rem",
  fontSize: "0.88rem",
  border: ativa ? "none" : "1px solid rgba(242, 244, 247, 0.25)",
});
