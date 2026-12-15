import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { gerarHashSenha, gerarToken } from "../utils/seguranca.js";

export const authService = {
  login({ email, senha } = {}) {
    if (!email || !senha) {
      throw new AppError("Informe e-mail e senha.");
    }

    const usuario = usuarioRepository.buscarPorEmail(String(email).trim().toLowerCase());

    if (!usuario || usuario.senhaHash !== gerarHashSenha(senha)) {
      throw new AppError("E-mail ou senha inválidos.", 401);
    }

    if (usuario.ativo !== 1) {
      throw new AppError("Acesso suspenso pelo gerente do escritório.", 403);
    }

    const { senhaHash, ...dados } = usuario;
    return { token: gerarToken(dados), usuario: dados };
  },
};
