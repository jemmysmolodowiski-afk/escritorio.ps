import { authService } from '../services/auth.service.js';

export const authController = {
  login(req, res) {
    const { email, senha } = req.body || {};
    const resultado = authService.autenticar(email, senha);
    return res.status(200).json(resultado);
  },

  perfilAtual(req, res) {
    return res.status(200).json({ usuario: req.usuario });
  },
};

