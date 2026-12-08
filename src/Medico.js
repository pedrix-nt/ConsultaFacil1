import { Pessoa } from "./Pessoa.js";

export class Medico extends Pessoa {
  #especialidade;

  constructor(nome, idade, altura, matricula, especialidade) {
    super(nome, idade, altura, matricula);
    this.#especialidade = especialidade;
  }

  get especialidade() {
    return this.#especialidade;
  }

  set especialidade(valor) {
    this.#especialidade = String(valor ?? "").trim();
  }

  SeApresentar() {
    return `[Medico] ${super.SeApresentar()} | Matricula: ${this.matricula} | Especialidade: ${this.#especialidade}`;
  }
}
