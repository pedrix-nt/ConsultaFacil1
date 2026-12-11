import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SistemadeCadastro } from "./SistemadeCadastro.js";
import { Paciente } from "./Paciente.js";
import { Medico } from "./Medico.js";
import { Atendente } from "./Atendente.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pastaPublic = path.resolve(__dirname, "../public");

const sistema = new SistemadeCadastro();

function lerCorpo(req) {
  return new Promise((resolve, reject) => {
    let dados = "";
    req.on("data", (chunk) => (dados += chunk));
    req.on("end", () => {
      try {
        resolve(dados ? JSON.parse(dados) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

function responderJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    // API: Listar ou buscar pessoas
    if (req.method === "GET" && url.pathname === "/api/pessoas") {
      const busca = url.searchParams.get("busca") || "";
      const lista = busca ? sistema.buscarPorNomeOuMatricula(busca) : sistema.Listar();
      const formatada = lista.map(({ id, pessoa }) => ({
        id,
        nome: pessoa.nome,
        tipo: pessoa instanceof Paciente ? "PACIENTE" : pessoa instanceof Medico ? "MEDICO" : "ATENDENTE",
        especialidade: pessoa instanceof Medico ? pessoa.especialidade : "",
        apresentacao: pessoa.SeApresentar()
      }));
      return responderJson(res, 200, formatada);
    }

    // API: Cadastrar pessoa
    if (req.method === "POST" && url.pathname === "/api/pessoas") {
      const body = await lerCorpo(req);
      let pessoa;
      if (body.tipo === "PACIENTE") {
        pessoa = new Paciente(body.nome, body.idade, body.altura, body.matricula, body.extra);
      } else if (body.tipo === "MEDICO") {
        pessoa = new Medico(body.nome, body.idade, body.altura, body.matricula, body.extra);
      } else {
        pessoa = new Atendente(body.nome, body.idade, body.altura, body.matricula, body.extra);
      }
      const id = sistema.cadastrarPessoa(pessoa);
      return responderJson(res, 201, { id });
    }

    // API: Excluir pessoa
    if (req.method === "DELETE" && url.pathname.startsWith("/api/pessoas/")) {
      const id = Number(url.pathname.split("/").pop());
      sistema.removerPessoa(id);
      return responderJson(res, 200, { ok: true });
    }

    // API: Listar consultas
    if (req.method === "GET" && url.pathname === "/api/consultas") {
      return responderJson(res, 200, sistema.listarConsultas());
    }

    // API: Agendar consulta
    if (req.method === "POST" && url.pathname === "/api/consultas") {
      const body = await lerCorpo(req);
      const id = sistema.agendarConsulta(
        body.pacienteId,
        body.medicoId,
        body.dataConsulta,
        body.horario
      );
      return responderJson(res, 201, { id });
    }

    // API: Cancelar consulta
    if (req.method === "PUT" && url.pathname.endsWith("/cancelar")) {
      const partes = url.pathname.split("/");
      const id = Number(partes[partes.length - 2]);
      sistema.cancelarConsulta(id);
      return responderJson(res, 200, { ok: true });
    }

    // Servir HTML e CSS
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      const html = fs.readFileSync(path.join(pastaPublic, "index.html"), "utf-8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(html);
    }

    if (req.method === "GET" && url.pathname === "/style.css") {
      const css = fs.readFileSync(path.join(pastaPublic, "style.css"), "utf-8");
      res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
      return res.end(css);
    }

    res.writeHead(404);
    res.end("Pagina nao encontrada");
  } catch (erro) {
    return responderJson(res, 400, { erro: erro.message });
  }
});

server.listen(3000, () => {
  console.log("Site ConsultaFacil rodando em: http://localhost:3000");
});
