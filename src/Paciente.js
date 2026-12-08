import { Pessoa } from "./Pessoa.js";

export class Paciente extends Pessoa {
  #cartaoSus;

  constructor(nome, idade, altura, matricula, cartaoSus) {
    super(nome, idade, altura, matricula);
    this.#cartaoSus = cartaoSus;
  }

  get cartaoSus() {
    return this.#cartaoSus;
  }

  set cartaoSus(valor) {
    this.#cartaoSus = String(valor ?? "").trim();
  }

  SeApresentar() {
    return `[Paciente] ${super.SeApresentar()} | Matricula: ${this.matricula} | Cartao SUS: ${this.#cartaoSus}`;
  }
}
