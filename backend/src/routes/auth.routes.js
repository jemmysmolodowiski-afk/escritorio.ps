import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { exigirAutenticacao } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", authController.login);
router.get("/eu", exigirAutenticacao, authController.perfilAtual);

export default router;
