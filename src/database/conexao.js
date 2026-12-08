import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const raizProjeto = path.resolve(__dirname, "../..");
const pastaDatabase = path.join(raizProjeto, "database");
const caminhoBanco = path.join(pastaDatabase, "consulta_facil.db");
const caminhoSchema = path.join(pastaDatabase, "schema.sql");

export function conectarBanco() {
  try {
    fs.mkdirSync(pastaDatabase, { recursive: true });
    const db = new DatabaseSync(caminhoBanco);
    db.exec("PRAGMA foreign_keys = ON;");

    if (fs.existsSync(caminhoSchema)) {
      const sqlSchema = fs.readFileSync(caminhoSchema, "utf-8");
      db.exec(sqlSchema);
    }

    return db;
  } catch (erro) {
    console.error("Erro ao conectar ou inicializar o banco de dados:", erro.message);
    throw erro;
  }
}
