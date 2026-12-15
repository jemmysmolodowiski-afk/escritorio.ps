import { Router } from "express";
import { usuarioController } from "../controllers/usuario.controller.js";
import { exigirAutenticacao, exigirGerente } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(exigirAutenticacao);
router.get("/", usuarioController.listar);
router.get("/:id", exigirGerente, usuarioController.buscarPorId);
router.post("/", exigirGerente, usuarioController.criar);
router.patch("/:id", exigirGerente, usuarioController.atualizar);
router.patch("/:id/permissoes", exigirGerente, usuarioController.atualizarPermissoes);
router.delete("/:id", exigirGerente, usuarioController.remover);

export default router;
