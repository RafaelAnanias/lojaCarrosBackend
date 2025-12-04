// ---------- IMPORTAÇÕES ----------
const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.text({ type: "*/*" })); // Permite receber texto puro

// ---------- BANCO DE DADOS ----------
const db = new sqlite3.Database("./carros.db");

// Cria tabela caso não exista
db.run(`
  CREATE TABLE IF NOT EXISTS carro (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    modelo TEXT UNIQUE,
    preco REAL
  )
`);

// ---------- ROTAS DA API ----------

// LISTAR CARROS
app.get("/listarCarros", (req, res) => {
  db.all("SELECT * FROM carro", [], (err, rows) => {
    if (err) return res.status(500).send("Erro ao listar carros");

    // Enviar no formato EXATO que seu front-end espera
    const resposta = rows.map(c => {
      return `{"id":${c.id},"modelo":"${c.modelo}","preco":${c.preco}}`;
    }).join("");

    res.send(resposta);
  });
});

// ADICIONAR OU ATUALIZAR CARRO
app.post("/saveCarro", (req, res) => {
  const body = req.body.trim();
  const [modelo, preco] = body.split(",");

  if (!modelo || !preco) return res.status(400).send("Dados inválidos");

  // Se já existe → atualiza. Senão → cria.
  db.run(
    `INSERT INTO carro (modelo, preco)
     VALUES (?, ?)
     ON CONFLICT(modelo)
     DO UPDATE SET preco = excluded.preco`,
    [modelo, parseFloat(preco)],
    (err) => {
      if (err) return res.status(500).send("Erro ao salvar");
      res.send("OK");
    }
  );
});

// DELETAR CARRO
app.post("/deleteCarro", (req, res) => {
  const modelo = req.body.trim();
  if (!modelo) return res.status(400).send("Modelo inválido");

  db.run("DELETE FROM carro WHERE modelo = ?", [modelo], function (err) {
    if (err) return res.status(500).send("Erro ao deletar");
    if (this.changes === 0) return res.status(404).send("Modelo não encontrado");
    res.send("OK");
  });
});

// ---------- INICIAR SERVIDOR ----------
const PORT = 8080;
app.listen(PORT, () => {
  console.log("API rodando na porta " + PORT);
});
