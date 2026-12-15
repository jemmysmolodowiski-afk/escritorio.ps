import { api } from "../services/api";
import { FormNovoMembro } from "./FormNovoMembro";
import { MembroEquipe } from "./MembroEquipe";

const LIMITE_EQUIPE = 5;

export function AbaEquipe({ equipe, onAtualizar, onNotificar }) {
  async function handleCriar(dados) {
    try {
      await api.criarUsuario(dados);
      onNotificar("sucesso", "Cadastro realizado!");
      onAtualizar();
      return true;
    } catch (err) {
      onNotificar("erro", err.message);
      return false;
    }
  }

  async function handleEditar(membro, dados) {
    try {
      await api.atualizarUsuario(membro.id, dados);
      onNotificar("sucesso", "Dados atualizados!");
      onAtualizar();
      return true;
    } catch (err) {
      onNotificar("erro", err.message);
      return false;
    }
  }

  async function handlePermissao(membro, campo) {
    try {
      const novoValor = membro[campo] === 1 ? 0 : 1;
      await api.atualizarPermissoes(membro.id, {
        podeCriar: membro.podeCriar,
        podeEditar: membro.podeEditar,
        podeExcluir: membro.podeExcluir,
        podeVerTodas: membro.podeVerTodas,
        ativo: membro.ativo,
        [campo]: novoValor,
      });
      onNotificar("sucesso", `Permissão de ${membro.nome} atualizada.`);
      onAtualizar();
    } catch (err) {
      onNotificar("erro", err.message);
    }
  }

  async function handleRemover(membro) {
    if (!window.confirm(`Remover ${membro.nome} da equipe?`)) return;
    try {
      await api.removerUsuario(membro.id);
      onNotificar("sucesso", `Acesso de ${membro.nome} removido.`);
      onAtualizar();
    } catch (err) {
      onNotificar("erro", err.message);
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: "1.35rem", marginBottom: "1rem" }}>Gestão da Equipe</h2>
      {equipe.length < LIMITE_EQUIPE && <FormNovoMembro onCadastrar={handleCriar} />}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {equipe.map((m) => (
          <MembroEquipe
            key={m.id}
            membro={m}
            onSalvar={handleEditar}
            onPermissao={handlePermissao}
            onRemover={handleRemover}
          />
        ))}
      </div>
    </div>
  );
}
