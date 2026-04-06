const express = require("express");
const router = express.Router();
const pool = require("../db");

// Rota para Salvar/Atualizar com ID Manual
router.post("/completo", async (req, res) => {
    const { idcarne, num1, num2, num3, num4, num5 } = req.body;

    // Validação de segurança para evitar erro de restrição não-nula
    if (!idcarne) {
        return res.status(400).json({ erro: "O campo ID (Número do Carnê) é obrigatório." });
    }

    try {
        const queryText = `
            INSERT INTO carne (idcarne, num1, num2, num3, num4, num5) 
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (idcarne) 
            DO UPDATE SET 
                num1 = EXCLUDED.num1,
                num2 = EXCLUDED.num2,
                num3 = EXCLUDED.num3,
                num4 = EXCLUDED.num4,
                num5 = EXCLUDED.num5
            RETURNING *`;
        
        const values = [
            parseInt(idcarne), 
            parseInt(num1) || 0, 
            parseInt(num2) || 0, 
            parseInt(num3) || 0, 
            parseInt(num4) || 0, 
            parseInt(num5) || 0
        ];

        const result = await pool.query(queryText, values);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("Erro no Banco:", err.message);
        res.status(500).json({ erro: "Falha ao gravar no banco: " + err.message });
    }
});

// Listar todos os registros
router.get("/listar", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM carne ORDER BY idcarne DESC");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

// Deletar registro
router.delete("/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM carne WHERE idcarne = $1", [req.params.id]);
        res.json({ mensagem: "Excluído com sucesso" });
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

module.exports = router;