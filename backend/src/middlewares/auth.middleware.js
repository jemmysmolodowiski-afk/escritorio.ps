import crypto from 'node:crypto';
import { AppError } from '../errors/AppError.js';
import { usuarioRepository } from '../repositories/usuario.repository.js';

const SEGREDO = process.env.CHAVE_TOKEN || 'escritorio-ps-chave-padrao';

export function gerarToken(usuario) {
  const payload = Buffer.from(
    JSON.stringify({ id: usuario.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }),
  ).toString('base64url');
  const assinatura = crypto.createHmac('sha256', SEGREDO).update(payload).digest('base64url');
  return `${payload}.${assinatura}`;
}

export function verificarToken(token) {
  const [payload, assinatura] = String(token || '').split('.');
  if (!payload || !assinatura) throw new AppError(401, 'Token inválido.');

  const esperada = crypto.createHmac('sha256', SEGREDO).update(payload).digest('base64url');
  if (assinatura !== esperada) throw new AppError(401, 'Assinatura de token inválida.');

  const dados = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
  if (!dados.id || dados.exp < Date.now()) throw new AppError(401, 'Sessão expirada.');

  return dados.id;
}

export function exigirAutenticacao(req, _res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null;
  if (!token) return next(new AppError(401, 'Autenticação obrigatória.'));

  try {
    const usuarioId = verificarToken(token);
    const usuario = usuarioRepository.buscarPorId(usuarioId);
    if (!usuario || usuario.ativo !== 1) {
      return next(new AppError(401, 'Usuário inativo ou não encontrado.'));
    }
    req.usuario = usuario;
    next();
  } catch (erro) {
    next(erro instanceof AppError ? erro : new AppError(401, 'Não autorizado.'));
  }
}

export function exigirGerente(req, _res, next) {
  if (req.usuario?.perfil !== 'GERENTE') {
    return next(new AppError(403, 'Acesso restrito ao gerente do escritório.'));
  }
  next();
}
