import { conectarBanco } from "../database/conexao.js";
import { Medico } from "../Medico.js";

export class MedicoDAO {
  #db;

  constructor(db = conectarBanco()) {
    this.#db = db;
  }

  criar(medico, crm = "CRM-PADRAO") {
    try {
      this.#db.exec("BEGIN");
      const insertPessoa = this.#db.prepare(
        "INSERT INTO pessoas (nome, idade, altura, matricula, tipo) VALUES (?, ?, ?, ?, 'MEDICO')"
      );
      const resPessoa = insertPessoa.run(
        medico.nome,
        medico.idade,
        medico.altura,
        medico.matricula
      );

      const insertMedico = this.#db.prepare(
        "INSERT INTO medicos (pessoa_id, especialidade, crm) VALUES (?, ?, ?)"
      );
      insertMedico.run(resPessoa.lastInsertRowid, medico.especialidade, crm);

      this.#db.exec("COMMIT");
      return Number(resPessoa.lastInsertRowid);
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao cadastrar medico (Create):", erro.message);
      throw erro;
    }
  }

  listarTodos() {
    try {
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, m.especialidade, m.crm
        FROM pessoas p
        INNER JOIN medicos m ON m.pessoa_id = p.id
        ORDER BY p.id ASC
      `);
      return stmt.all().map((row) => ({
        id: row.id,
        crm: row.crm,
        medico: new Medico(row.nome, row.idade, row.altura, row.matricula, row.especialidade)
      }));
    } catch (erro) {
      console.error("Erro ao listar medicos (Read):", erro.message);
      throw erro;
    }
  }

  buscarPorIdOuMatricula(valor) {
    try {
      const termo = String(valor ?? "").trim();
      const stmt = this.#db.prepare(`
        SELECT p.id, p.nome, p.idade, p.altura, p.matricula, m.especialidade, m.crm
        FROM pessoas p
        INNER JOIN medicos m ON m.pessoa_id = p.id
        WHERE CAST(p.id AS TEXT) = ? OR LOWER(p.matricula) = LOWER(?)
      `);
      const row = stmt.get(termo, termo);
      if (!row) return null;
      return {
        id: row.id,
        crm: row.crm,
        medico: new Medico(row.nome, row.idade, row.altura, row.matricula, row.especialidade)
      };
    } catch (erro) {
      console.error("Erro ao buscar medico (Read):", erro.message);
      throw erro;
    }
  }

  atualizar(id, dados) {
    try {
      this.#db.exec("BEGIN");
      const updPessoa = this.#db.prepare(`
        UPDATE pessoas
        SET nome = ?, idade = ?, altura = ?, matricula = ?
        WHERE id = ? AND tipo = 'MEDICO'
      `);
      const resPessoa = updPessoa.run(
        dados.nome,
        dados.idade,
        dados.altura,
        dados.matricula,
        Number(id)
      );

      if (dados.especialidade !== undefined || dados.crm !== undefined) {
        const atual = this.#db
          .prepare("SELECT especialidade, crm FROM medicos WHERE pessoa_id = ?")
          .get(Number(id));
        const novaEsp = dados.especialidade ?? atual?.especialidade ?? "";
        const novoCrm = dados.crm ?? atual?.crm ?? "";
        this.#db
          .prepare("UPDATE medicos SET especialidade = ?, crm = ? WHERE pessoa_id = ?")
          .run(novaEsp, novoCrm, Number(id));
      }

      this.#db.exec("COMMIT");
      return resPessoa.changes > 0;
    } catch (erro) {
      try {
        this.#db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Erro ao atualizar medico (Update):", erro.message);
      throw erro;
    }
  }

  remover(id) {
    try {
      const stmt = this.#db.prepare("DELETE FROM pessoas WHERE id = ? AND tipo = 'MEDICO'");
      const res = stmt.run(Number(id));
      return res.changes > 0;
    } catch (erro) {
      console.error("Erro ao remover medico (Delete):", erro.message);
      throw erro;
    }
  }
}
