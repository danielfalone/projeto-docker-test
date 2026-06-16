const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();

const dataDir = '/app/data'; 

// Cria a pasta se ela não existir (evita erro ao iniciar no K8s)
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log("Pasta /app/data preparada com sucesso!");
}

const dbPath = path.join(dataDir, 'universidade.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Erro ao abrir o banco de dados:", err.message);
    } else {
        console.log("Banco de dados conectado em:", dbPath);
    }
});

app.use(bodyParser.json());
app.use(express.static('public'));

// Tabela de estudantes
db.run(`CREATE TABLE IF NOT EXISTS estudantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    endereco TEXT,
    cidade TEXT,
    estado TEXT,
    email TEXT,
    telefone TEXT
)`);

// Rotas API
app.get('/api/estudantes', (req, res) => {
    db.all("SELECT * FROM estudantes", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/estudantes', (req, res) => {
    const { nome, endereco, cidade, estado, email, telefone } = req.body;
    db.run(`INSERT INTO estudantes (nome, endereco, cidade, estado, email, telefone) VALUES (?,?,?,?,?,?)`, 
    [nome, endereco, cidade, estado, email, telefone], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

app.delete('/api/estudantes/:id', (req, res) => {
    db.run(`DELETE FROM estudantes WHERE id = ?`, req.params.id, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({status: "ok"});
    });
});

app.put('/api/estudantes/:id', (req, res) => {
    const { nome, endereco, cidade, estado, email, telefone } = req.body;
    const { id } = req.params;

    db.run(
        `UPDATE estudantes SET nome=?, endereco=?, cidade=?, estado=?, email=?, telefone=? WHERE id=?`,
        [nome, endereco, cidade, estado, email, telefone, id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ status: "ok", message: "Estudante atualizado com sucesso" });
        }
    );
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));