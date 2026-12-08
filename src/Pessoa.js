export class Pessoa {
  #nome;
  #idade;
  #altura;
  #matricula;

  constructor(nome, idade, altura, matricula = "") {
    if (new.target === Pessoa) {
      throw new Error("Pessoa nao pode ser instanciada diretamente.");
    }
    this.#nome = nome;
    this.#idade = Number(idade);
    this.#altura = Number(altura);
    this.#matricula = matricula;
  }

  get nome() {
    return this.#nome;
  }

  set nome(valor) {
    if (valor && String(valor).trim() !== "") {
      this.#nome = String(valor).trim();
    }
  }

  get idade() {
    return this.#idade;
  }

  set idade(valor) {
    const num = Number(valor);
    if (!Number.isNaN(num) && num >= 0) {
      this.#idade = num;
    }
  }

  get altura() {
    return this.#altura;
  }

  set altura(valor) {
    const num = Number(valor);
    if (!Number.isNaN(num) && num > 0) {
      this.#altura = num;
    }
  }

  get matricula() {
    return this.#matricula;
  }

  set matricula(valor) {
    this.#matricula = String(valor ?? "").trim();
  }

  SeApresentar() {
    return `Nome: ${this.#nome} | Idade: ${this.#idade} | Altura: ${this.#altura}m`;
  }
}
