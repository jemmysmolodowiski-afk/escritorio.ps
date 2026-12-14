import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { gerarHashSenha } from "./auth.service.js";

export const usuarioService = {
  listarEquipe() {
    return usuarioRepository.listarTodos();
  },

  cadastrarFuncionaria(dados) {
    const nome = String(dados.nome || "").trim();
    const email = String(dados.email || "")
      .trim()
      .toLowerCase();
    const senha = String(dados.senha || "").trim();

    if (!nome || !email || senha.length < 4) {
      throw new AppError(
        400,
        "Informe nome, e-mail válido e senha com pelo menos 4 caracteres.",
      );
    }

    if (usuarioRepository.contarAtivos() >= 5) {
      throw new AppError(
        400,
        "Limite máximo atingido: o escritório comporta até 5 pessoas ativas.",
      );
    }

    if (usuarioRepository.buscarPorEmail(email)) {
      throw new AppError(
        409,
        "Já existe uma conta cadastrada com este e-mail.",
      );
    }

    return usuarioRepository.criar({
      nome,
      email,
      senhaHash: gerarHashSenha(senha),
      perfil: "FUNCIONARIA",
      podeCriar: dados.podeCriar ? 1 : 0,
      podeEditar: dados.podeEditar ? 1 : 0,
      podeExcluir: dados.podeExcluir ? 1 : 0,
      podeVerTodas: dados.podeVerTodas ? 1 : 0,
      criadoEm: new Date().toISOString(),
    });
  },

  atualizarPermissoes(id, dados) {
    const alvo = usuarioRepository.buscarPorId(id);
    if (!alvo) {
      throw new AppError(404, "Membro da equipe não encontrado.");
    }

    if (alvo.perfil === "GERENTE") {
      throw new AppError(
        403,
        "As permissões da gerência não podem ser restringidas.",
      );
    }

    const ativo = dados.ativo === undefined ? alvo.ativo : dados.ativo ? 1 : 0;
    if (
      ativo === 1 &&
      alvo.ativo === 0 &&
      usuarioRepository.contarAtivos() >= 5
    ) {
      throw new AppError(400, "Limite máximo de 5 membros ativos atingido.");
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
