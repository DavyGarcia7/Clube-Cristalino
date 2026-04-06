const express = require("express");
const router = express.Router();
const pool = require("../db");

const limparCPF = (cpf) => (cpf ? cpf.replace(/\D/g, "") : "");

router.post("/completo", async (req, res) => {
    let { nomepessoa, nascimento, cpf, cargo, telefone, email } = req.body;
    try {
        if (!nomepessoa || !cpf) {
            return res.status(400).json({ erro: "Nome e CPF são obrigatórios" });
        }
        const cpfLimpo = limparCPF(cpf);
        const queryText = `INSERT INTO pessoa (nomepessoa, nascimento, cpf, cargo, telefone, email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
        const values = [nomepessoa, nascimento, cpfLimpo, cargo, telefone, email];
        const result = await pool.query(queryText, values);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === "23505") {
            return res.status(400).json({ erro: "Este CPF já está cadastrado." });
        }
        res.status(500).json({ erro: err.message });
    }
});

router.get("/listar", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM pessoa ORDER BY idpessoa DESC");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM pessoa WHERE idpessoa = $1", [req.params.id]);
        res.json({ mensagem: "Excluído com sucesso" });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

// routes/cadastro.js

// UPDATE - Editar Usuário
// routes/cadastro.js

// Rota para EDITAR usuário (Faltava esta parte!)
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { nomepessoa, nascimento, cpf, cargo, telefone, email } = req.body;
    
    try {
        const queryText = `
            UPDATE pessoa 
            SET nomepessoa = $1, nascimento = $2, cpf = $3, cargo = $4, telefone = $5, email = $6
            WHERE idpessoa = $7
            RETURNING *`;
        
        const values = [nomepessoa, nascimento, cpf, cargo, telefone, email, id];
        const result = await pool.query(queryText, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ erro: "Usuário não encontrado" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ erro: "Erro ao atualizar: " + err.message });
    }
});

module.exports = router;