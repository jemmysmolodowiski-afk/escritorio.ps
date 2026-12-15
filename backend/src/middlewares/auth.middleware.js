import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { verificarToken } from "../utils/seguranca.js";

export function exigirAutenticacao(req, _res, next) {
  const cabecalho = req.headers.authorization || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : null;
  if (!token) return next(new AppError(401, "Autenticação obrigatória."));

  try {
    const usuarioId = verificarToken(token);
    const usuario = usuarioRepository.buscarPorId(usuarioId);
    if (!usuario || usuario.ativo !== 1) {
      return next(new AppError(401, "Usuário inativo ou não encontrado."));
    }
    req.usuario = usuario;
    next();
  } catch (erro) {
    next(erro instanceof AppError ? erro : new AppError(401, "Não autorizado."));
  }
}

export function exigirGerente(req, _res, next) {
  if (req.usuario?.perfil !== "GERENTE") {
    return next(new AppError(403, "Acesso restrito ao gerente do escritório."));
  }
  next();
}
