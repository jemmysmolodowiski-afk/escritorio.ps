import { useState, useEffect } from "react";
import { api, obterToken, removerToken } from "./services/api";
import { hojeLocal } from "./utils/datas";
import { Login } from "./components/Login";
import { Cabecalho } from "./components/Cabecalho";
import { Aviso } from "./components/Aviso";
import { EstadoCarregamento } from "./components/EstadoCarregamento";
import { PainelDemandas } from "./components/PainelDemandas";
import { CardDemanda } from "./components/CardDemanda";
import { AbaEquipe } from "./components/AbaEquipe";
import { AbaHistorico } from "./components/AbaHistorico";
import { ModalDemanda } from "./components/ModalDemanda";
import { useAviso } from "./hooks/useAviso";
import { useDados } from "./hooks/useDados";

const FILTROS_VAZIOS = { responsavelId: "", status: "", tipoData: "mes", valorData: "" };

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [verificandoSessao, setVerificandoSessao] = useState(() => Boolean(obterToken()));
  const [aba, setAba] = useState("demandas");
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({});
  const { aviso, notificar } = useAviso();
  const { demandas, equipe, carregando, erro, carregar, tentarDeNovo } = useDados(
    usuario,
    aba,
    filtros,
  );

  useEffect(() => {
    if (!obterToken()) return;
    api
      .perfilAtual()
      .then((res) => setUsuario(res.usuario))
      .catch(() => removerToken())
      .finally(() => setVerificandoSessao(false));
  }, []);

  useEffect(() => {
    const expirou = () => setUsuario(null);
    window.addEventListener("sessao-expirada", expirou);
    return () => window.removeEventListener("sessao-expirada", expirou);
  }, []);

  function sair() {
    removerToken();
    setUsuario(null);
    setAba("demandas");
  }

  async function executar(acao, mensagemSucesso) {
    try {
      await acao();
      if (mensagemSucesso) notificar("sucesso", mensagemSucesso);
      carregar();
      return true;
    } catch (err) {
      notificar("erro", err.message);
      return false;
    }
  }

  function abrirModal(demanda = null) {
    setEditando(demanda);
    setForm({
      titulo: demanda?.titulo ?? "",
      descricao: demanda?.descricao ?? "",
      clienteNome: demanda?.clienteNome ?? "",
      prazo: demanda?.prazo ?? hojeLocal(),
      responsavelId: demanda?.responsavelId ?? usuario.id,
    });
    setModalAberto(true);
  }

  async function salvarDemanda(e) {
    e.preventDefault();
    const ok = editando
      ? await executar(() => api.editarDemanda(editando.id, form), "Demanda atualizada!")
      : await executar(() => api.criarDemanda(form), "Demanda criada!");
    if (ok) setModalAberto(false);
  }

  function excluir(id) {
    if (!window.confirm("Excluir esta demanda?")) return;
    executar(() => api.excluirDemanda(id), "Demanda excluída.");
  }

  if (verificandoSessao)
    return <div style={{ padding: "2rem", textAlign: "center" }}>Carregando Escritório PS...</div>;
  if (!usuario) return <Login onLoginSucesso={setUsuario} />;

  const ehGerente = usuario.perfil === "GERENTE";
  const nomes = Object.fromEntries(equipe.map((m) => [m.id, m.nome]));

  const renderCard = (d) => (
    <CardDemanda
      key={d.id}
      demanda={d}
      responsavelNome={nomes[d.responsavelId] || d.responsavelNome}
      onToggle={() => executar(() => api.alternarConclusao(d.id))}
      onEditar={ehGerente || usuario.podeEditar === 1 ? () => abrirModal(d) : null}
      onExcluir={ehGerente || usuario.podeExcluir === 1 ? () => excluir(d.id) : null}
    />
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Cabecalho usuario={usuario} aba={aba} onTrocarAba={setAba} onSair={sair} />

      <main style={{ flex: 1, maxWidth: "1100px", width: "100%", margin: "0 auto", padding: "1.5rem" }}>
        <Aviso {...aviso} />

        {erro || carregando ? (
          <EstadoCarregamento
            carregando={carregando}
            erro={erro}
            onTentarDeNovo={tentarDeNovo}
          />
        ) : (
          <>
            {aba === "demandas" && (
              <PainelDemandas
                demandas={demandas}
                podeCriar={ehGerente || usuario.podeCriar === 1}
                onNovaDemanda={() => abrirModal()}
                renderCard={renderCard}
              />
            )}
            {aba === "historico" && (
              <AbaHistorico
                demandas={demandas}
                equipe={equipe}
                filtros={filtros}
                onMudarFiltros={setFiltros}
                onLimparFiltros={() => setFiltros(FILTROS_VAZIOS)}
                renderCard={renderCard}
              />
            )}
            {aba === "equipe" && ehGerente && (
              <AbaEquipe equipe={equipe} onAtualizar={carregar} onNotificar={notificar} />
            )}
          </>
        )}
      </main>

      {modalAberto && (
        <ModalDemanda
          editando={editando}
          form={form}
          setForm={setForm}
          equipe={equipe}
          onSalvar={salvarDemanda}
          onFechar={() => setModalAberto(false)}
        />
      )}
    </div>
  );
}
