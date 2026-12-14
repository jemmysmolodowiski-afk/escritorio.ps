import crypto from "node:crypto";
import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { gerarToken } from "../middlewares/auth.middleware.js";

export function gerarHashSenha(senha) {
  return crypto.createHash("sha256").update(String(senha)).digest("hex");
}

export const authService = {
  autenticar(email, senha) {
    if (!email || !senha) {
      throw new AppError(400, "Informe e-mail e senha.");
    }

    const emailNormalizado = String(email).trim().toLowerCase();
    const usuario = usuarioRepository.buscarPorEmail(emailNormalizado);

    if (!usuario || usuario.senhaHash !== gerarHashSenha(senha)) {
      throw new AppError(401, "E-mail ou senha inválidos.");
    }

    if (usuario.ativo !== 1) {
      throw new AppError(403, "Acesso suspenso pelo gerente do escritório.");
    }

    const { senhaHash: _omitido, ...usuarioPublico } = usuario;
    const token = gerarToken(usuarioPublico);

    return { token, usuario: usuarioPublico };
  },
};
