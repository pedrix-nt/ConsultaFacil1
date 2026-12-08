import { Pessoa } from "./Pessoa.js";

export class Atendente extends Pessoa {
  #setor;

  constructor(nome, idade, altura, matricula, setor) {
    super(nome, idade, altura, matricula);
    this.#setor = setor;
  }

  get setor() {
    return this.#setor;
  }

  set setor(valor) {
    this.#setor = String(valor ?? "").trim();
  }

  SeApresentar() {
    return `[Atendente] ${super.SeApresentar()} | Matricula: ${this.matricula} | Setor: ${this.#setor}`;
  }
}
