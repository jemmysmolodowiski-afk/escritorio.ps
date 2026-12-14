import { Router } from "express";
import { demandaController } from "../controllers/demanda.controller.js";
import { exigirAutenticacao } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(exigirAutenticacao);
router.get("/", demandaController.listar);
router.post("/", demandaController.criar);
router.patch("/:id", demandaController.editar);
router.patch("/:id/concluir", demandaController.alternarConclusao);
router.delete("/:id", demandaController.excluir);

export default router;
