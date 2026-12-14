import { usuarioService } from "../services/usuario.service.js";

export const usuarioController = {
  listar(_req, res) {
    const equipe = usuarioService.listarEquipe();
    return res.status(200).json(equipe);
  },

  criar(req, res) {
    const nova = usuarioService.cadastrarFuncionaria(req.body || {});
    return res.status(201).json(nova);
  },

  atualizarPermissoes(req, res) {
    const id = Number(req.params.id);
    const atualizada = usuarioService.atualizarPermissoes(id, req.body || {});
    return res.status(200).json(atualizada);
  },
};
