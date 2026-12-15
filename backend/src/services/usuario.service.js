import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { gerarHashSenha } from "../utils/seguranca.js";

const LIMITE_ATIVOS = 5;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const usuarioService = {
  // Quem não é gerente recebe só o necessário para escolher responsável (sem e-mail e permissões).
  listar(usuarioLogado) {
    const equipe = usuarioRepository.listar();
    if (usuarioLogado?.perfil === "GERENTE") return equipe;
    return equipe.map(({ id, nome, perfil }) => ({ id, nome, perfil }));
  },

  buscarPorId(id) {
    const usuario = usuarioRepository.buscarPorId(id);
    if (!usuario) {
      throw new AppError("Usuário não encontrado.", 404);
    }
    return usuario;
  },

  criar({ nome = "", email = "", senha = "", podeCriar, podeEditar, podeExcluir, podeVerTodas } = {}) {
    // 1. obrigatórios
    nome = String(nome).trim();
    senha = String(senha).trim();
    if (!nome || !String(email).trim() || !senha) {
      throw new AppError("Nome, e-mail e senha são obrigatórios.");
    }

    // 2. formato
    email = String(email).trim().toLowerCase();
    if (!REGEX_EMAIL.test(email)) {
      throw new AppError("E-mail inválido.");
    }
    if (senha.length < 8) {
      throw new AppError("A senha deve ter pelo menos 8 caracteres.");
    }

    // 3. regra de negócio
    if (usuarioRepository.contarAtivos() >= LIMITE_ATIVOS) {
      throw new AppError(`Limite de ${LIMITE_ATIVOS} pessoas ativas atingido.`, 409);
    }

    // 4. duplicidade
    const existente = usuarioRepository.buscarPorEmail(email);
    if (existente?.ativo === 1) {
      throw new AppError("Já existe uma conta com este e-mail.", 409);
    }

    const dados = {
      nome,
      senhaHash: gerarHashSenha(senha),
      podeCriar: podeCriar ? 1 : 0,
      podeEditar: podeEditar ? 1 : 0,
      podeExcluir: podeExcluir ? 1 : 0,
      podeVerTodas: podeVerTodas ? 1 : 0,
    };

    // e-mail de alguém removido antes: reativa a mesma conta
    if (existente) {
      return usuarioRepository.reativar(existente.id, dados);
    }

    return usuarioRepository.criar({
      ...dados,
      email,
      perfil: "FUNCIONARIA",
      criadoEm: new Date().toISOString(),
    });
  },

  remover(id) {
    const usuario = this.buscarPorId(id);

    if (usuario.ativo !== 1) {
      throw new AppError("Usuário não encontrado.", 404);
    }
    if (usuario.perfil === "GERENTE") {
      throw new AppError("A conta do gerente não pode ser removida.", 403);
    }

    usuarioRepository.remover(id);
  },

  atualizar(id, { nome = "", email = "" } = {}) {
    this.buscarPorId(id);

    // 1. obrigatórios
    nome = String(nome).trim();
    email = String(email).trim().toLowerCase();
    if (!nome || !email) {
      throw new AppError("Nome e e-mail são obrigatórios.");
    }

    // 2. formato
    if (!REGEX_EMAIL.test(email)) {
      throw new AppError("E-mail inválido.");
    }

    // 3. duplicidade (outra conta com o mesmo e-mail)
    const dono = usuarioRepository.buscarPorEmail(email);
    if (dono && dono.id !== id) {
      throw new AppError("Já existe uma conta com este e-mail.", 409);
    }

    return usuarioRepository.atualizar(id, { nome, email });
  },

  atualizarPermissoes(id, dados = {}) {
    const usuario = this.buscarPorId(id);

    if (usuario.perfil === "GERENTE") {
      throw new AppError("As permissões da gerência não podem ser alteradas.", 403);
    }

    const ativo = dados.ativo === undefined ? usuario.ativo : dados.ativo ? 1 : 0;
    if (ativo === 1 && usuario.ativo === 0 && usuarioRepository.contarAtivos() >= LIMITE_ATIVOS) {
      throw new AppError(`Limite de ${LIMITE_ATIVOS} pessoas ativas atingido.`, 409);
    }

    return usuarioRepository.atualizarPermissoes(id, {
      podeCriar: dados.podeCriar ? 1 : 0,
      podeEditar: dados.podeEditar ? 1 : 0,
      podeExcluir: dados.podeExcluir ? 1 : 0,
      podeVerTodas: dados.podeVerTodas ? 1 : 0,
      ativo,
    });
  },
};
