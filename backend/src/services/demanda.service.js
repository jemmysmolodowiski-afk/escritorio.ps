import { AppError } from "../errors/AppError.js";
import { demandaRepository } from "../repositories/demanda.repository.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";

function hoje() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

function diasEntre(inicio, fim) {
  const ms = new Date(`${fim}T00:00:00`) - new Date(`${inicio}T00:00:00`);
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function dataValida(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const convertida = new Date(`${data}T00:00:00Z`);
  if (isNaN(convertida)) return false;
  return convertida.toISOString().slice(0, 10) === data; // barra 2026-02-31
}

function comStatus(demanda) {
  const concluida = demanda.concluida === 1;
  const diasAtraso = concluida ? 0 : Math.max(0, diasEntre(demanda.prazo, hoje()));
  const atrasada = diasAtraso >= 1;
  const status = concluida ? "CONCLUIDA" : atrasada ? "ATRASADA" : "PENDENTE";
  return { ...demanda, status, atrasada, diasAtraso };
}

function ehGerente(usuario) {
  return usuario.perfil === "GERENTE";
}

function podeMexer(usuario, demanda) {
  return ehGerente(usuario) || usuario.podeVerTodas === 1 || demanda.responsavelId === usuario.id;
}

function validarResponsavel(id) {
  const responsavel = usuarioRepository.buscarPorId(id);
  if (!responsavel) {
    throw new AppError("Responsável não encontrado.", 404);
  }
  if (responsavel.ativo !== 1) {
    throw new AppError("O responsável está inativo.");
  }
}

export const demandaService = {
  listar(usuario, filtros = {}) {
    const verTodas = ehGerente(usuario) || usuario.podeVerTodas === 1;
    const demandas = verTodas
      ? demandaRepository.listar()
      : demandaRepository.listarPorResponsavel(usuario.id);

    let lista = demandas.map(comStatus);

    if (filtros.responsavelId) {
      lista = lista.filter((d) => d.responsavelId === Number(filtros.responsavelId));
    }
    if (filtros.status) {
      lista = lista.filter((d) => d.status === filtros.status);
    }

    const periodo = filtros.dia || filtros.mes || filtros.ano;
    if (periodo) {
      lista = lista.filter(
        (d) => d.prazo.startsWith(periodo) || d.concluidaEm?.startsWith(periodo),
      );
    }

    return lista;
  },

  buscarPorId(usuario, id) {
    const demanda = demandaRepository.buscarPorId(id);
    if (!demanda) {
      throw new AppError("Demanda não encontrada.", 404);
    }
    if (!podeMexer(usuario, demanda)) {
      throw new AppError("Você não tem acesso a esta demanda.", 403);
    }
    return comStatus(demanda);
  },

  criar(usuario, { titulo = "", descricao = "", clienteNome = "", prazo = "", responsavelId } = {}) {
    if (!ehGerente(usuario) && usuario.podeCriar !== 1) {
      throw new AppError("Você não tem permissão para criar demandas.", 403);
    }

    titulo = String(titulo).trim();
    prazo = String(prazo).trim();
    responsavelId = Number(responsavelId || usuario.id);

    // 1. obrigatórios
    if (!titulo || !prazo) {
      throw new AppError("Título e prazo são obrigatórios.");
    }

    // 2. formato
    if (!dataValida(prazo)) {
      throw new AppError("Prazo inválido. Use o formato AAAA-MM-DD.");
    }

    // 3. regra de negócio
    validarResponsavel(responsavelId);

    const demanda = demandaRepository.criar({
      titulo,
      descricao: String(descricao).trim(),
      clienteNome: String(clienteNome).trim(),
      prazo,
      responsavelId,
      criadoPorId: usuario.id,
      criadoEm: new Date().toISOString(),
    });

    return comStatus(demanda);
  },

  atualizar(usuario, id, dados = {}) {
    if (!ehGerente(usuario) && usuario.podeEditar !== 1) {
      throw new AppError("Você não tem permissão para editar demandas.", 403);
    }

    const atual = this.buscarPorId(usuario, id);

    const titulo = String(dados.titulo ?? atual.titulo).trim();
    const prazo = String(dados.prazo ?? atual.prazo).trim();
    const responsavelId = Number(dados.responsavelId ?? atual.responsavelId);

    if (!titulo || !prazo) {
      throw new AppError("Título e prazo são obrigatórios.");
    }
    if (!dataValida(prazo)) {
      throw new AppError("Prazo inválido. Use o formato AAAA-MM-DD.");
    }
    validarResponsavel(responsavelId);

    const demanda = demandaRepository.atualizar(id, {
      titulo,
      descricao: String(dados.descricao ?? atual.descricao).trim(),
      clienteNome: String(dados.clienteNome ?? atual.clienteNome).trim(),
      prazo,
      responsavelId,
      editadoPorNome: usuario.nome,
      editadoEm: new Date().toISOString(),
    });

    return comStatus(demanda);
  },

  concluir(usuario, id) {
    const atual = this.buscarPorId(usuario, id);
    const concluir = atual.concluida === 0;

    const demanda = demandaRepository.atualizarConclusao(id, {
      concluida: concluir ? 1 : 0,
      concluidaEm: concluir ? new Date().toISOString() : null,
      feitaEmAtraso: concluir && diasEntre(atual.prazo, hoje()) >= 1 ? 1 : 0,
    });

    return comStatus(demanda);
  },

  remover(usuario, id) {
    if (!ehGerente(usuario) && usuario.podeExcluir !== 1) {
      throw new AppError("Você não tem permissão para excluir demandas.", 403);
    }

    this.buscarPorId(usuario, id);
    demandaRepository.remover(id);
  },
};
