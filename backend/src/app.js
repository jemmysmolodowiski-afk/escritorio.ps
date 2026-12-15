import express from "express";
import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import demandasRoutes from "./routes/demandas.routes.js";
import { rotaNaoEncontrada } from "./middlewares/rotaNaoEncontrada.js";
import { tratadorDeErros } from "./middlewares/tratadorDeErros.js";

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json());

app.get("/saude", (req, res) => {
  res.status(200).json({ status: "ok", sistema: "Escritório PS" });
});

app.use("/auth", authRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/demandas", demandasRoutes);

app.use(rotaNaoEncontrada);
app.use(tratadorDeErros);

export default app;
