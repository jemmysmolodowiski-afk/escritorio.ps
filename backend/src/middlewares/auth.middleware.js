import { AppError } from "../errors/AppError.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { verificarToken } from "../utils/seguranca.js";

export function exigirAutenticacao(req, res, next) {
  const cabecalho = req.headers.authorization || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : null;
  if (!token) return next(new AppError("Autenticação obrigatória.", 401));

  try {
    const usuarioId = verificarToken(token);
    const usuario = usuarioRepository.buscarPorId(usuarioId);
    if (!usuario || usuario.ativo !== 1) {
      return next(new AppError("Usuário inativo ou não encontrado.", 401));
    }
    req.usuario = usuario;
    next();
  } catch (erro) {
    next(erro instanceof AppError ? erro : new AppError("Não autorizado.", 401));
  }
}

export function exigirGerente(req, res, next) {
  if (req.usuario?.perfil !== "GERENTE") {
    return next(new AppError("Acesso restrito ao gerente do escritório.", 403));
  }
  next();
}
