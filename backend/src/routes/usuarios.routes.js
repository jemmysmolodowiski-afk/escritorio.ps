import { Router } from "express";
import { usuarioController } from "../controllers/usuario.controller.js";
import {
  exigirAutenticacao,
  exigirGerente,
} from "../middlewares/auth.middleware.js";

const router = Router();

router.use(exigirAutenticacao);
router.get("/", usuarioController.listar);
router.post("/", exigirGerente, usuarioController.criar);
router.patch(
  "/:id/permissoes",
  exigirGerente,
  usuarioController.atualizarPermissoes,
);

export default router;
