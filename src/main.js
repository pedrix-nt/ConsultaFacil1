import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { SistemadeCadastro } from "./SistemadeCadastro.js";
import { Paciente } from "./Paciente.js";
import { Medico } from "./Medico.js";
import { Atendente } from "./Atendente.js";

const rl = readline.createInterface({ input, output });
const sistema = new SistemadeCadastro();

async function exibirMenu() {
  let executando = true;

  while (executando) {
    console.log("\n=== MENU - CONSULTAFACIL (POO) ===");
    console.log("1 - Cadastrar pessoa");
    console.log("2 - Listar todas as pessoas");
    console.log("3 - Buscar pessoa por nome ou matricula");
    console.log("0 - Sair");

    const opcao = (await rl.question("Escolha uma opcao: ")).trim();

    switch (opcao) {
      case "1": {
        console.log("\nTipo de pessoa:");
        console.log("1 - Paciente");
        console.log("2 - Medico");
        console.log("3 - Atendente");
        const tipo = (await rl.question("Tipo: ")).trim();

        const nome = (await rl.question("Nome: ")).trim();
        const idade = Number((await rl.question("Idade: ")).trim());
        const altura = Number((await rl.question("Altura (ex: 1.70): ")).trim());
        const matricula = (await rl.question("Matricula: ")).trim();

        if (!nome || Number.isNaN(idade) || Number.isNaN(altura)) {
          console.log("Dados invalidos. Tente novamente.");
          break;
        }

        if (tipo === "1") {
          const cartaoSus = (await rl.question("Cartao SUS: ")).trim();
          sistema.cadastrarPessoa(new Paciente(nome, idade, altura, matricula, cartaoSus));
          console.log("Paciente cadastrado com sucesso!");
        } else if (tipo === "2") {
          const especialidade = (await rl.question("Especialidade: ")).trim();
          sistema.cadastrarPessoa(new Medico(nome, idade, altura, matricula, especialidade));
          console.log("Medico cadastrado com sucesso!");
        } else if (tipo === "3") {
          const setor = (await rl.question("Setor: ")).trim();
          sistema.cadastrarPessoa(new Atendente(nome, idade, altura, matricula, setor));
          console.log("Atendente cadastrado com sucesso!");
        } else {
          console.log("Tipo invalido.");
        }
        break;
      }

      case "2": {
        const lista = sistema.Listar();
        console.log("\n--- PESSOAS CADASTRADAS ---");
        if (lista.length === 0) {
          console.log("Nenhuma pessoa cadastrada ainda.");
        } else {
          lista.forEach((pessoa, i) => {
            console.log(`${i + 1}. ${pessoa.SeApresentar()}`);
          });
        }
        break;
      }

      case "3": {
        const termo = (await rl.question("Digite o nome ou matricula: ")).trim();
        const encontrados = sistema.buscarPorNomeOuMatricula(termo);
        console.log("\n--- RESULTADO DA BUSCA ---");
        if (encontrados.length === 0) {
          console.log("Nenhuma pessoa encontrada.");
        } else {
          encontrados.forEach((pessoa) => {
            console.log(pessoa.SeApresentar());
          });
        }
        break;
      }

      case "0": {
        executando = false;
        console.log("Saindo do sistema...");
        break;
      }

      default:
        console.log("Opcao invalida.");
        break;
    }
  }

  rl.close();
}

exibirMenu();
