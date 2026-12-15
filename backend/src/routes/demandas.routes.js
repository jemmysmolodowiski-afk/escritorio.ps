import { Router } from "express";
import { demandaController } from "../controllers/demanda.controller.js";
import { exigirAutenticacao } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(exigirAutenticacao);
router.get("/", demandaController.listar);
router.post("/", demandaController.criar);
router.get("/:id", demandaController.buscarPorId);
router.patch("/:id", demandaController.atualizar);
router.patch("/:id/concluir", demandaController.concluir);
router.delete("/:id", demandaController.remover);

export default router;
