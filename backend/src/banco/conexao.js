import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const caminhoBanco = path.join(__dirname, "..", "..", "escritorio-ps.db");
const caminhoSchema = path.join(__dirname, "schema.sql");

const db = new DatabaseSync(caminhoBanco);
db.exec("PRAGMA foreign_keys = ON;");

const schemaSql = fs.readFileSync(caminhoSchema, "utf-8");
db.exec(schemaSql);

export default db;
