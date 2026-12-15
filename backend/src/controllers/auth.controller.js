import { authService } from "../services/auth.service.js";

export const authController = {
  login(req, res) {
    res.status(200).json(authService.login(req.body));
  },

  perfil(req, res) {
    res.status(200).json({ usuario: req.usuario });
  },
};
