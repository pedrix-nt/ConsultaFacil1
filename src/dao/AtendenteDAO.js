import { conectarBanco } from "../database/conexao.js";
import { Atendente } from "../Atendente.js";

export class AtendenteDAO {
  #db;

  constructor(db = conectarBanco()) {
    this.#db = db;
  }

  criar(atendente) {
    try {
      this.#db.exec("BEGIN");
      const insertPessoa = this.#db.prepare(
        "INSERT INTO pessoas (nome, idade, altura, matricula, tipo) VALUES (?, ?, ?, ?, 'ATENDENTE')"
      );
      const resPessoa = insertPessoa.run(
        atendente.nome,
        atendente.idade,
        atendente.altura,
        atendente.matricula
      );

      const insertAtendente = this.#db.prepare(
        "INSERT INTO atendentes (pessoa_id, setor) VALUES (?, ?)"
      );
      insertAtendente.run(resPessoa.lastInsertRowid, atendente.setor);

      this.#db.exec("COMMIT");
      return Number(resPessoa.lastInsertRowid);
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao cadastrar atendente (Create):", erro.message);
      throw erro;
    }
  }

  listarTodos() {
    try {
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, a.setor
        FROM pessoas p
        INNER JOIN atendentes a ON a.pessoa_id = p.id
        ORDER BY p.id ASC
      `);
      return stmt.all().map((row) => ({
        id: row.id,
        atendente: new Atendente(row.nome, row.idade, row.altura, row.matricula, row.setor)
      }));
    } catch (erro) {
      console.error("Erro ao listar atendentes (Read):", erro.message);
      throw erro;
    }
  }

  buscarPorIdOuMatricula(valor) {
    try {
      const termo = String(valor ?? "").trim();
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, a.setor
        FROM pessoas p
        INNER JOIN atendentes a ON a.pessoa_id = p.id
        WHERE CAST(p.id AS TEXT) = ? OR LOWER(p.matricula) = LOWER(?)
      `);
      const row = stmt.get(termo, termo);
      if (!row) return null;
      return {
        id: row.id,
        atendente: new Atendente(row.nome, row.idade, row.altura, row.matricula, row.setor)
      };
    } catch (erro) {
      console.error("Erro ao buscar atendente (Read):", erro.message);
      throw erro;
    }
  }

  atualizar(id, dados) {
    try {
      this.#db.exec("BEGIN");
      const updPessoa = this.#db.prepare(`
        UPDATE pessoas
        SET nome = ?, idade = ?, altura = ?, matricula = ?
        WHERE id = ? AND tipo = 'ATENDENTE'
      `);
      const resPessoa = updPessoa.run(
        dados.nome,
        dados.idade,
        dados.altura,
        dados.matricula,
        Number(id)
      );

      if (dados.setor !== undefined) {
        this.#db
          .prepare("UPDATE atendentes SET setor = ? WHERE pessoa_id = ?")
          .run(dados.setor, Number(id));
      }

      this.#db.exec("COMMIT");
      return resPessoa.changes > 0;
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao atualizar atendente (Update):", erro.message);
      throw erro;
    }
  }

  remover(id) {
    try {
      const stmt = this.#db.prepare("DELETE FROM pessoas WHERE id = ? AND tipo = 'ATENDENTE'");
      const res = stmt.run(Number(id));
      return res.changes > 0;
    } catch (erro) {
      console.error("Erro ao remover atendente (Delete):", erro.message);
      throw erro;
    }
  }
}
