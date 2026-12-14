import { AppError } from "../errors/AppError.js";
import { demandaRepository } from "../repositories/demanda.repository.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";

function hojeIso() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function diasDiferenca(prazoIso, referenciaIso) {
  const d1 = new Date(`${prazoIso}T00:00:00`);
  const d2 = new Date(`${referenciaIso}T00:00:00`);
  return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
}

function enriquecerDemanda(demanda) {
  const hoje = hojeIso();
  const concluida = demanda.concluida === 1;
  const diasAtraso = concluida
    ? 0
    : Math.max(0, diasDiferenca(demanda.prazo, hoje));
  const atrasada = !concluida && diasAtraso >= 1;

  let status = "PENDENTE";
  if (concluida) status = "CONCLUIDA";
  else if (atrasada) status = "ATRASADA";

  return {
    ...demanda,
    status,
    atrasada,
    diasAtraso,
  };
}

export const demandaService = {
  listar(usuario, filtros = {}) {
    const podeVerTodas =
      usuario.perfil === "GERENTE" || usuario.podeVerTodas === 1;
    const brutas = podeVerTodas
      ? demandaRepository.listarTodas()
      : demandaRepository.listarPorResponsavel(usuario.id);

    let lista = brutas.map(enriquecerDemanda);

    if (filtros.responsavelId) {
      const respId = Number(filtros.responsavelId);
      lista = lista.filter((d) => d.responsavelId === respId);
    }

    if (filtros.status) {
      lista = lista.filter((d) => d.status === filtros.status);
    }

    if (filtros.dia) {
      lista = lista.filter(
        (d) =>
          d.prazo === filtros.dia ||
          (d.concluidaEm && d.concluidaEm.startsWith(filtros.dia)),
      );
    } else if (filtros.mes) {
      lista = lista.filter(
        (d) =>
          d.prazo.startsWith(filtros.mes) ||
          (d.concluidaEm && d.concluidaEm.startsWith(filtros.mes)),
      );
    } else if (filtros.ano) {
      lista = lista.filter(
        (d) =>
          d.prazo.startsWith(filtros.ano) ||
          (d.concluidaEm && d.concluidaEm.startsWith(filtros.ano)),
      );
    }

    return lista;
  },

  criar(usuario, dados) {
    if (usuario.perfil !== "GERENTE" && usuario.podeCriar !== 1) {
      throw new AppError(403, "Você não tem permissão para criar demandas.");
    }

    const titulo = String(dados.titulo || "").trim();
    const descricao = String(dados.descricao || "").trim();
    const clienteNome = String(dados.clienteNome || "").trim();
    const prazo = String(dados.prazo || "").trim();
    const responsavelId = Number(dados.responsavelId || usuario.id);

    if (!titulo || !/^\d{4}-\d{2}-\d{2}$/.test(prazo)) {
      throw new AppError(
        400,
        "Informe o título da demanda e uma data de prazo válida.",
      );
    }

    const responsavel = usuarioRepository.buscarPorId(responsavelId);
    if (!responsavel || responsavel.ativo !== 1) {
      throw new AppError(
        400,
        "Responsável selecionado é inválido ou está inativo.",
      );
    }

    const criada = demandaRepository.criar({
      titulo,
      descricao,
      clienteNome,
      prazo,
      responsavelId,
      criadoPorId: usuario.id,
      criadoEm: new Date().toISOString(),
    });

    return enriquecerDemanda(criada);
  },

  editar(usuario, id, dados) {
    if (usuario.perfil !== "GERENTE" && usuario.podeEditar !== 1) {
      throw new AppError(403, "Você não tem permissão para editar demandas.");
    }

    const existente = demandaRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, "Demanda não encontrada.");
    }

    if (
      usuario.perfil !== "GERENTE" &&
      usuario.podeVerTodas !== 1 &&
      existente.responsavelId !== usuario.id
    ) {
      throw new AppError(403, "Você não pode editar demandas de outra colega.");
    }

    const titulo = String(dados.titulo ?? existente.titulo).trim();
    const descricao = String(dados.descricao ?? existente.descricao).trim();
    const clienteNome = String(
      dados.clienteNome ?? existente.clienteNome,
    ).trim();
    const prazo = String(dados.prazo ?? existente.prazo).trim();
    const responsavelId = Number(
      dados.responsavelId ?? existente.responsavelId,
    );

    if (!titulo || !/^\d{4}-\d{2}-\d{2}$/.test(prazo)) {
      throw new AppError(400, "Título e prazo válido são obrigatórios.");
    }

    const responsavel = usuarioRepository.buscarPorId(responsavelId);
    if (!responsavel || responsavel.ativo !== 1) {
      throw new AppError(400, "Responsável inválido.");
    }

    const atualizada = demandaRepository.atualizar(id, {
      titulo,
      descricao,
      clienteNome,
      prazo,
      responsavelId,
      editadoPorNome: usuario.nome,
      editadoEm: new Date().toISOString(),
    });

    return enriquecerDemanda(atualizada);
  },

  alternarConclusao(usuario, id) {
    const existente = demandaRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, "Demanda não encontrada.");
    }

    if (
      usuario.perfil !== "GERENTE" &&
      usuario.podeVerTodas !== 1 &&
      existente.responsavelId !== usuario.id
    ) {
      throw new AppError(
        403,
        "Você não tem permissão para alterar esta demanda.",
      );
    }

    const vaiConcluir = existente.concluida === 0;
    const agoraIso = new Date().toISOString();
    const hoje = hojeIso();
    const feitaEmAtraso =
      vaiConcluir && diasDiferenca(existente.prazo, hoje) >= 1 ? 1 : 0;

    const atualizada = demandaRepository.atualizarConclusao(id, {
      concluida: vaiConcluir ? 1 : 0,
      concluidaEm: vaiConcluir ? agoraIso : null,
      feitaEmAtraso: vaiConcluir ? feitaEmAtraso : 0,
    });

    return enriquecerDemanda(atualizada);
  },

  excluir(usuario, id) {
    if (usuario.perfil !== "GERENTE" && usuario.podeExcluir !== 1) {
      throw new AppError(403, "Você não tem permissão para excluir demandas.");
    }

    const existente = demandaRepository.buscarPorId(id);
    if (!existente) {
      throw new AppError(404, "Demanda não encontrada.");
    }

    demandaRepository.excluir(id);
  },
};
