export class Consulta {
  #pacienteId;
  #medicoId;
  #dataConsulta;
  #horario;
  #status;

  constructor(pacienteId, medicoId, dataConsulta, horario, status = "AGENDADA") {
    this.#pacienteId = Number(pacienteId);
    this.#medicoId = Number(medicoId);
    this.#dataConsulta = String(dataConsulta ?? "").trim();
    this.#horario = String(horario ?? "").trim();
    this.#status = String(status ?? "AGENDADA").trim();
  }

  get pacienteId() {
    return this.#pacienteId;
  }

  get medicoId() {
    return this.#medicoId;
  }

  get dataConsulta() {
    return this.#dataConsulta;
  }

  get horario() {
    return this.#horario;
  }

  get status() {
    return this.#status;
  }
}
