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
    console.log("\n=== MENU - CONSULTAFACIL UBS ===");
    console.log("1 - Cadastrar pessoa (Paciente / Medico / Atendente)");
    console.log("2 - Listar todas as pessoas");
    console.log("3 - Buscar pessoa por nome ou matricula");
    console.log("4 - Atualizar pessoa por ID");
    console.log("5 - Remover pessoa por ID");
    console.log("6 - Agendar consulta (Paciente + Medico)");
    console.log("7 - Listar consultas agendadas");
    console.log("8 - Cancelar consulta por ID");
    console.log("0 - Sair");

    const opcao = (await rl.question("Escolha uma opcao: ")).trim();

    try {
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

          if (!nome || !matricula || Number.isNaN(idade) || Number.isNaN(altura)) {
            console.log("Dados invalidos. Tente novamente.");
            break;
          }

          if (tipo === "1") {
            const cartaoSus = (await rl.question("Cartao SUS: ")).trim();
            const id = sistema.cadastrarPessoa(
              new Paciente(nome, idade, altura, matricula, cartaoSus)
            );
            console.log(`Paciente cadastrado com sucesso! ID: ${id}`);
          } else if (tipo === "2") {
            const especialidade = (await rl.question("Especialidade: ")).trim();
            const id = sistema.cadastrarPessoa(
              new Medico(nome, idade, altura, matricula, especialidade)
            );
            console.log(`Medico cadastrado com sucesso! ID: ${id}`);
          } else if (tipo === "3") {
            const setor = (await rl.question("Setor: ")).trim();
            const id = sistema.cadastrarPessoa(
              new Atendente(nome, idade, altura, matricula, setor)
            );
            console.log(`Atendente cadastrado com sucesso! ID: ${id}`);
          } else {
            console.log("Tipo invalido.");
          }
          break;
        }

        case "2": {
          const lista = sistema.Listar();
          console.log("\n--- PESSOAS NO BANCO ---");
          if (lista.length === 0) {
            console.log("Nenhum registro encontrado.");
          } else {
            lista.forEach(({ id, pessoa }) => {
              console.log(`ID ${id} -> ${pessoa.SeApresentar()}`);
            });
          }
          break;
        }

        case "3": {
          const termo = (await rl.question("Digite nome ou matricula: ")).trim();
          const encontrados = sistema.buscarPorNomeOuMatricula(termo);
          console.log("\n--- RESULTADO DA BUSCA ---");
          if (encontrados.length === 0) {
            console.log("Nenhuma pessoa encontrada.");
          } else {
            encontrados.forEach(({ id, pessoa }) => {
              console.log(`ID ${id} -> ${pessoa.SeApresentar()}`);
            });
          }
          break;
        }

        case "4": {
          const id = Number((await rl.question("Digite o ID para atualizar: ")).trim());
          const nome = (await rl.question("Novo nome: ")).trim();
          const idade = Number((await rl.question("Nova idade: ")).trim());
          const altura = Number((await rl.question("Nova altura: ")).trim());
          const matricula = (await rl.question("Nova matricula: ")).trim();

          const ok = sistema.atualizarPessoa(id, { nome, idade, altura, matricula });
          console.log(ok ? "Registro atualizado!" : "ID nao encontrado.");
          break;
        }

        case "5": {
          const id = Number((await rl.question("Digite o ID para remover: ")).trim());
          const ok = sistema.removerPessoa(id);
          console.log(ok ? "Registro removido!" : "ID nao encontrado.");
          break;
        }

        case "6": {
          const lista = sistema.Listar();
          console.log("\n--- PESSOAS DISPONIVEIS (VEJA OS IDs) ---");
          lista.forEach(({ id, pessoa }) => {
            console.log(`ID ${id} -> ${pessoa.SeApresentar()}`);
          });

          const pacienteId = Number((await rl.question("\nID do Paciente: ")).trim());
          const medicoId = Number((await rl.question("ID do Medico: ")).trim());
          const dataConsulta = (await rl.question("Data (ex: 15/12/2026): ")).trim();
          const horario = (await rl.question("Horario (ex: 08:30): ")).trim();

          if (!dataConsulta || !horario || Number.isNaN(pacienteId) || Number.isNaN(medicoId)) {
            console.log("Dados de agendamento invalidos.");
            break;
          }

          const consultaId = sistema.agendarConsulta(
            pacienteId,
            medicoId,
            dataConsulta,
            horario
          );
          console.log(`Consulta agendada com sucesso! Codigo da consulta: ${consultaId}`);
          break;
        }

        case "7": {
          const consultas = sistema.listarConsultas();
          console.log("\n--- CONSULTAS AGENDADAS NA UBS ---");
          if (consultas.length === 0) {
            console.log("Nenhuma consulta agendada ainda.");
          } else {
            consultas.forEach((c) => {
              console.log(
                `Consulta #${c.id} [${c.status}] | Data: ${c.data_consulta} as ${c.horario} | Paciente: ${c.paciente_nome} (SUS: ${c.cartao_sus}) | Medico: ${c.medico_nome} (${c.especialidade})`
              );
            });
          }
          break;
        }

        case "8": {
          const id = Number((await rl.question("Digite o ID da consulta para cancelar: ")).trim());
          const ok = sistema.cancelarConsulta(id);
          console.log(ok ? "Consulta cancelada!" : "Consulta nao encontrada ou ja cancelada.");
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
    } catch (erro) {
      console.error("Operacao nao concluida:", erro.message);
    }
  }

  rl.close();
}

exibirMenu();
