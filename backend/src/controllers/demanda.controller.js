import { demandaService } from "../services/demanda.service.js";

export const demandaController = {
  listar(req, res) {
    const lista = demandaService.listar(req.usuario, req.query);
    return res.status(200).json(lista);
  },

  criar(req, res) {
    const criada = demandaService.criar(req.usuario, req.body || {});
    return res.status(201).json(criada);
  },

  editar(req, res) {
    const id = Number(req.params.id);
    const atualizada = demandaService.editar(req.usuario, id, req.body || {});
    return res.status(200).json(atualizada);
  },

  alternarConclusao(req, res) {
    const id = Number(req.params.id);
    const atualizada = demandaService.alternarConclusao(req.usuario, id);
    return res.status(200).json(atualizada);
  },

  excluir(req, res) {
    const id = Number(req.params.id);
    demandaService.excluir(req.usuario, id);
    return res.status(204).send();
  },
};
