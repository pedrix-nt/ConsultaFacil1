export class SistemadeCadastro {
  #pessoas;

  constructor() {
    this.#pessoas = [];
  }

  cadastrarPessoa(pessoa) {
    if (!pessoa || typeof pessoa.SeApresentar !== "function") {
      throw new Error("Objeto invalido para cadastro.");
    }
    this.#pessoas.push(pessoa);
    return true;
  }

  Listar() {
    return [...this.#pessoas];
  }

  buscarPorNomeOuMatricula(termo) {
    const busca = String(termo ?? "").trim().toLowerCase();
    if (!busca) return [];
    return this.#pessoas.filter(
      (p) =>
        String(p.nome).toLowerCase().includes(busca) ||
        String(p.matricula).toLowerCase().includes(busca)
    );
  }
}
