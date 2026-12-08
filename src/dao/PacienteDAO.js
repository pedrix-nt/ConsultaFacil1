import { conectarBanco } from "../database/conexao.js";
import { Paciente } from "../Paciente.js";

export class PacienteDAO {
  #db;

  constructor(db = conectarBanco()) {
    this.#db = db;
  }

  criar(paciente) {
    try {
      this.#db.exec("BEGIN");
      const insertPessoa = this.#db.prepare(
        "INSERT INTO pessoas (nome, idade, altura, matricula, tipo) VALUES (?, ?, ?, ?, 'PACIENTE')"
      );
      const resPessoa = insertPessoa.run(
        paciente.nome,
        paciente.idade,
        paciente.altura,
        paciente.matricula
      );

      const insertPaciente = this.#db.prepare(
        "INSERT INTO pacientes (pessoa_id, cartao_sus) VALUES (?, ?)"
      );
      insertPaciente.run(resPessoa.lastInsertRowid, paciente.cartaoSus);

      this.#db.exec("COMMIT");
      return Number(resPessoa.lastInsertRowid);
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao cadastrar paciente (Create):", erro.message);
      throw erro;
    }
  }

  listarTodos() {
    try {
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, pac.cartao_sus
        FROM pessoas p
        INNER JOIN pacientes pac ON pac.pessoa_id = p.id
        ORDER BY p.id ASC
      `);
      return stmt.all().map((row) => ({
        id: row.id,
        paciente: new Paciente(row.nome, row.idade, row.altura, row.matricula, row.cartao_sus)
      }));
    } catch (erro) {
      console.error("Erro ao listar pacientes (Read):", erro.message);
      throw erro;
    }
  }

  buscarPorIdOuMatricula(valor) {
    try {
      const termo = String(valor ?? "").trim();
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, pac.cartao_sus
        FROM pessoas p
        INNER JOIN pacientes pac ON pac.pessoa_id = p.id
        WHERE CAST(p.id AS TEXT) = ? OR LOWER(p.matricula) = LOWER(?)
      `);
      const row = stmt.get(termo, termo);
      if (!row) return null;
      return {
        id: row.id,
        paciente: new Paciente(row.nome, row.idade, row.altura, row.matricula, row.cartao_sus)
      };
    } catch (erro) {
      console.error("Erro ao buscar paciente (Read):", erro.message);
      throw erro;
    }
  }

  atualizar(id, dados) {
    try {
      this.#db.exec("BEGIN");
      const updPessoa = this.#db.prepare(`
        UPDATE pessoas
        SET nome = ?, idade = ?, altura = ?, matricula = ?
        WHERE id = ? AND tipo = 'PACIENTE'
      `);
      const resPessoa = updPessoa.run(
        dados.nome,
        dados.idade,
        dados.altura,
        dados.matricula,
        Number(id)
      );

      if (dados.cartaoSus !== undefined) {
        const updPaciente = this.#db.prepare(
          "UPDATE pacientes SET cartao_sus = ? WHERE pessoa_id = ?"
        );
        updPaciente.run(dados.cartaoSus, Number(id));
      }

      this.#db.exec("COMMIT");
      return resPessoa.changes > 0;
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao atualizar paciente (Update):", erro.message);
      throw erro;
    }
  }

  remover(id) {
    try {
      const stmt = this.#db.prepare("DELETE FROM pessoas WHERE id = ? AND tipo = 'PACIENTE'");
      const res = stmt.run(Number(id));
      return res.changes > 0;
    } catch (erro) {
      console.error("Erro ao remover paciente (Delete):", erro.message);
      throw erro;
    }
  }
}
