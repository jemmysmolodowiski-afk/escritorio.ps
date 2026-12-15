import { demandaService } from "../services/demanda.service.js";

export const demandaController = {
  listar(req, res) {
    res.status(200).json(demandaService.listar(req.usuario, req.query));
  },

  buscarPorId(req, res) {
    res.status(200).json(demandaService.buscarPorId(req.usuario, Number(req.params.id)));
  },

  criar(req, res) {
    res.status(201).json(demandaService.criar(req.usuario, req.body));
  },

  atualizar(req, res) {
    res.status(200).json(demandaService.atualizar(req.usuario, Number(req.params.id), req.body));
  },

  concluir(req, res) {
    res.status(200).json(demandaService.concluir(req.usuario, Number(req.params.id)));
  },

  remover(req, res) {
    demandaService.remover(req.usuario, Number(req.params.id));
    res.status(204).send();
  },
};
