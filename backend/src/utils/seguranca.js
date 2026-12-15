import crypto from "node:crypto";
import { AppError } from "../errors/AppError.js";

// Sem CHAVE_TOKEN no .env, gera uma chave aleatória a cada início (os logins expiram ao reiniciar).
const SEGREDO = process.env.CHAVE_TOKEN || crypto.randomBytes(32).toString("hex");
const VALIDADE_MS = 7 * 24 * 60 * 60 * 1000;

function assinar(payload) {
  return crypto.createHmac("sha256", SEGREDO).update(payload).digest("base64url");
}

export function gerarHashSenha(senha) {
  return crypto.createHash("sha256").update(String(senha)).digest("hex");
}

export function gerarToken(usuario) {
  const payload = Buffer.from(
    JSON.stringify({ id: usuario.id, exp: Date.now() + VALIDADE_MS }),
  ).toString("base64url");
  return `${payload}.${assinar(payload)}`;
}

export function verificarToken(token) {
  const [payload, assinatura] = String(token || "").split(".");
  if (!payload || !assinatura) throw new AppError("Token inválido.", 401);

  const recebida = Buffer.from(assinatura);
  const esperada = Buffer.from(assinar(payload));
  if (recebida.length !== esperada.length || !crypto.timingSafeEqual(recebida, esperada)) {
    throw new AppError("Assinatura de token inválida.", 401);
  }

  const dados = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
  if (!dados.id || dados.exp < Date.now()) {
    throw new AppError("Sessão expirada.", 401);
  }

  return dados.id;
}
