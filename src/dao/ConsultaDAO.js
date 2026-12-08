import { conectarBanco } from "../database/conexao.js";

export class ConsultaDAO {
  #db;

  constructor(db = conectarBanco()) {
    this.#db = db;
  }

  agendar(consulta) {
    try {
      const pacienteExiste = this.#db
        .prepare("SELECT pessoa_id FROM pacientes WHERE pessoa_id = ?")
        .get(consulta.pacienteId);

      if (!pacienteExiste) {
        throw new Error("Paciente nao encontrado. Cadastre o paciente antes de agendar.");
      }

      const medicoExiste = this.#db
        .prepare("SELECT pessoa_id FROM medicos WHERE pessoa_id = ?")
        .get(consulta.medicoId);

      if (!medicoExiste) {
        throw new Error("Medico nao encontrado. Cadastre o medico antes de agendar.");
      }

      const conflito = this.#db
        .prepare(`
          SELECT id FROM consultas
          WHERE medico_id = ? AND data_consulta = ? AND horario = ? AND status = 'AGENDADA'
        `)
        .get(consulta.medicoId, consulta.dataConsulta, consulta.horario);

      if (conflito) {
        throw new Error("Este medico ja possui uma consulta agendada nessa data e horario.");
      }

      const stmt = this.#db.prepare(`
        INSERT INTO consultas (paciente_id, medico_id, data_consulta, horario, status)
        VALUES (?, ?, ?, ?, ?)
      `);
      const res = stmt.run(
        consulta.pacienteId,
        consulta.medicoId,
        consulta.dataConsulta,
        consulta.horario,
        consulta.status
      );

      return Number(res.lastInsertRowid);
    } catch (erro) {
      console.error("Erro ao agendar consulta:", erro.message);
      throw erro;
    }
  }

  listarTodas() {
    try {
      const stmt = this.#db.prepare(`
        SELECT
          c.id,
          c.data_consulta,
          c.horario,
          c.status,
          pac_p.nome AS paciente_nome,
          pac.cartao_sus,
          med_p.nome AS medico_nome,
          med.especialidade
        FROM consultas c
        INNER JOIN pacientes pac ON pac.pessoa_id = c.paciente_id
        INNER JOIN pessoas pac_p ON pac_p.id = pac.pessoa_id
        INNER JOIN medicos med ON med.pessoa_id = c.medico_id
        INNER JOIN pessoas med_p ON med_p.id = med.pessoa_id
        ORDER BY c.data_consulta ASC, c.horario ASC
      `);
      return stmt.all();
    } catch (erro) {
      console.error("Erro ao listar consultas:", erro.message);
      throw erro;
    }
  }

  cancelar(id) {
    try {
      const stmt = this.#db.prepare(
        "UPDATE consultas SET status = 'CANCELADA' WHERE id = ? AND status = 'AGENDADA'"
      );
      const res = stmt.run(Number(id));
      return res.changes > 0;
    } catch (erro) {
      console.error("Erro ao cancelar consulta:", erro.message);
      throw erro;
    }
  }
}
