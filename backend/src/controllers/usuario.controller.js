import { usuarioService } from "../services/usuario.service.js";

export const usuarioController = {
  listar(req, res) {
    res.status(200).json(usuarioService.listar(req.usuario));
  },

  buscarPorId(req, res) {
    res.status(200).json(usuarioService.buscarPorId(Number(req.params.id)));
  },

  criar(req, res) {
    res.status(201).json(usuarioService.criar(req.body));
  },

  atualizar(req, res) {
    res.status(200).json(usuarioService.atualizar(Number(req.params.id), req.body));
  },

  atualizarPermissoes(req, res) {
    res.status(200).json(usuarioService.atualizarPermissoes(Number(req.params.id), req.body));
  },

  remover(req, res) {
    usuarioService.remover(Number(req.params.id));
    res.status(204).send();
  },
};
