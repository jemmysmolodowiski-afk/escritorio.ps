import express from "express";
import cors from "cors";
import { AppError } from "./errors/AppError.js";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import demandasRoutes from "./routes/demandas.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/saude", (_req, res) => {
  res
    .status(200)
    .json({ status: "ok", sistema: "Escritório PS — Paulo Setúbal" });
});

app.use("/auth", authRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/demandas", demandasRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }
  console.error(err);
  return res.status(500).json({ erro: "Erro interno do servidor." });
});

export default app;
