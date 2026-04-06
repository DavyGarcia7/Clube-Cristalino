const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet"); 
const app = express();

// 1. Middlewares Globais
// Ajustado para ser mais permissivo com scripts e estilos
app.use(helmet({
    contentSecurityPolicy: false, // Desative o CSP temporariamente para destravar o HTML
}));

app.use(cors()); 
app.use(express.json()); 

// 2. Importação das Rotas
const cadastroRoutes = require('./routes/cadastro'); 
const carnesRoutes = require('./routes/newcarne'); 

// 3. Definição dos Endpoints da API
app.use('/api/cadastro', cadastroRoutes);
app.use('/api/carnes', carnesRoutes);

// 4. Servir arquivos estáticos (AQUI ESTÁ A CHAVE)
// Primeiro tentamos entregar o arquivo real (ex: carnes.html)
app.use(express.static(path.join(__dirname, 'public'), {
    extensions: ['html'],
    index: 'index.html'
}));

// 5. Rota de Fallback Simples (Substitui a Curinga complexa)
// Se o usuário digitar algo que não existe, volta pro index
app.use((req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// 6. Iniciar Servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Sistema Destravado: http://localhost:${PORT}`);
});