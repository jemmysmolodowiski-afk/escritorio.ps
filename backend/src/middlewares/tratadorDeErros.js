import { AppError } from "../errors/AppError.js";

export function tratadorDeErros(erro, req, res, next) {
  if (erro instanceof AppError) {
    return res.status(erro.statusCode).json({ erro: erro.message });
  }

  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido." });
  }

  console.error(erro);
  return res.status(500).json({ erro: "Erro interno do servidor." });
}
