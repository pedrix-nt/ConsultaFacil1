import { conectarBanco } from "./database/conexao.js";
import { PacienteDAO } from "./dao/PacienteDAO.js";
import { MedicoDAO } from "./dao/MedicoDAO.js";
import { AtendenteDAO } from "./dao/AtendenteDAO.js";
import { ConsultaDAO } from "./dao/ConsultaDAO.js";
import { Paciente } from "./Paciente.js";
import { Medico } from "./Medico.js";
import { Atendente } from "./Atendente.js";
import { Consulta } from "./Consulta.js";

export class SistemadeCadastro {
  #db;
  #pacienteDAO;
  #medicoDAO;
  #atendenteDAO;
  #consultaDAO;

  constructor(db = conectarBanco()) {
    this.#db = db;
    this.#pacienteDAO = new PacienteDAO(this.#db);
    this.#medicoDAO = new MedicoDAO(this.#db);
    this.#atendenteDAO = new AtendenteDAO(this.#db);
    this.#consultaDAO = new ConsultaDAO(this.#db);
  }

  cadastrarPessoa(pessoa) {
    try {
      if (pessoa instanceof Paciente) {
        return this.#pacienteDAO.criar(pessoa);
      }
      if (pessoa instanceof Medico) {
        return this.#medicoDAO.criar(pessoa);
      }
      if (pessoa instanceof Atendente) {
        return this.#atendenteDAO.criar(pessoa);
      }
      throw new Error("Tipo de pessoa nao suportado para persistencia.");
    } catch (erro) {
      console.error("Falha ao persistir cadastro:", erro.message);
      throw erro;
    }
  }

  Listar() {
    try {
      const pacientes = this.#pacienteDAO.listarTodos().map((item) => ({
        id: item.id,
        pessoa: item.paciente
      }));
      const medicos = this.#medicoDAO.listarTodos().map((item) => ({
        id: item.id,
        pessoa: item.medico
      }));
      const atendentes = this.#atendenteDAO.listarTodos().map((item) => ({
        id: item.id,
        pessoa: item.atendente
      }));

      return [...pacientes, ...medicos, ...atendentes].sort((a, b) => a.id - b.id);
    } catch (erro) {
      console.error("Falha ao listar registros do banco:", erro.message);
      throw erro;
    }
  }

  buscarPorNomeOuMatricula(termo) {
    try {
      const busca = String(termo ?? "").trim().toLowerCase();
      if (!busca) return [];
      return this.Listar().filter(
        ({ pessoa }) =>
          String(pessoa.nome).toLowerCase().includes(busca) ||
          String(pessoa.matricula).toLowerCase().includes(busca)
      );
    } catch (erro) {
      console.error("Falha na busca:", erro.message);
      throw erro;
    }
  }

  atualizarPessoa(id, dados) {
    try {
      const numId = Number(id);
      const registro = this.#db.prepare("SELECT tipo FROM pessoas WHERE id = ?").get(numId);
      if (!registro) return false;

      if (registro.tipo === "PACIENTE") {
        return this.#pacienteDAO.atualizar(numId, dados);
      }
      if (registro.tipo === "MEDICO") {
        return this.#medicoDAO.atualizar(numId, dados);
      }
      if (registro.tipo === "ATENDENTE") {
        return this.#atendenteDAO.atualizar(numId, dados);
      }
      return false;
    } catch (erro) {
      console.error("Falha ao atualizar registro:", erro.message);
      throw erro;
    }
  }

  removerPessoa(id) {
    try {
      const numId = Number(id);
      const stmt = this.#db.prepare("DELETE FROM pessoas WHERE id = ?");
      const res = stmt.run(numId);
      return res.changes > 0;
    } catch (erro) {
      console.error("Falha ao remover registro:", erro.message);
      throw erro;
    }
  }

  agendarConsulta(pacienteId, medicoId, dataConsulta, horario) {
    const consulta = new Consulta(pacienteId, medicoId, dataConsulta, horario);
    return this.#consultaDAO.agendar(consulta);
  }

  listarConsultas() {
    return this.#consultaDAO.listarTodas();
  }

  cancelarConsulta(consultaId) {
    return this.#consultaDAO.cancelar(consultaId);
  }
}
