// public/usuarios.js

// 1. Variável de controle para saber se estamos editando ou criando um novo
let usuarioIdEmEdicao = null;

// 2. Função principal que configura os botões e eventos ao carregar a página
function inicializarUsuarios() {
    const modal = document.getElementById('modalCadastro');
    const btnAbrir = document.getElementById('abrirModal');
    const btnFechar = document.getElementById('fecharModal');
    const form = document.getElementById('formCadastro');

    // Configura botões de Abrir e Fechar Modal
    if (btnAbrir && modal && btnFechar) {
        btnAbrir.onclick = () => {
            usuarioIdEmEdicao = null; // Garante que é um novo cadastro
            form.reset();
            document.querySelector('#modalCadastro h2').innerText = "Cadastro de Usuário";
            modal.classList.remove('hidden');
        };

        btnFechar.onclick = () => {
            fecharEFinalizar();
        };
    }

    // Configura o envio do formulário (Salvar / Atualizar)
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            
            const dados = {
                nomepessoa: document.getElementById('nomepessoa').value,
                cpf: document.getElementById('cpf').value,
                nascimento: document.getElementById('nascimento').value,
                email: document.getElementById('email').value,
                telefone: document.getElementById('telefone').value,
                cargo: document.getElementById('cargo').value
            };

            // Define se envia para a rota de cadastro (POST) ou edição (PUT)
            const url = usuarioIdEmEdicao 
                ? `/api/cadastro/${usuarioIdEmEdicao}` 
                : '/api/cadastro/completo';
            
            const metodo = usuarioIdEmEdicao ? 'PUT' : 'POST';

            try {
                const res = await fetch(url, {
                    method: metodo,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dados)
                });

                if (res.ok) {
                    alert(usuarioIdEmEdicao ? "✅ Atualizado com sucesso!" : "✅ Cadastrado com sucesso!");
                    fecharEFinalizar();
                } else {
                    const result = await res.json();
                    alert("❌ Erro: " + (result.erro || "Falha na operação"));
                }
            } catch (err) {
                console.error(err);
                alert("⚠️ Falha de conexão com o servidor");
            }
        };
    }
    
    // Carrega a lista de usuários assim que a página abre
    carregarTabela();
}

// 3. Função para carregar os dados do banco na tabela HTML
async function carregarTabela() {
    const corpo = document.getElementById('tabela-usuarios-corpo');
    if (!corpo) return;

    try {
        const response = await fetch('/api/cadastro/listar');
        const pessoas = await response.json();
        
        corpo.innerHTML = pessoas.map(p => `
            <tr class="border-b">
                <td class="p-4">${p.nomepessoa}</td>
                <td class="p-4">${p.email || ''}</td>
                <td class="p-4">${p.cargo || ''}</td>
                <td class="p-4 flex gap-2">
                    <button onclick="prepararEdicao(${p.idpessoa})" class="btn-edit" title="Editar">✏️</button>
                    <button onclick="deletarUsuario(${p.idpessoa})" class="btn-delete" title="Excluir">🗑️</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Erro ao carregar tabela:", err);
    }
}

// 4. Função para buscar os dados de um usuário e preencher o modal para edição
async function prepararEdicao(id) {
    usuarioIdEmEdicao = id;
    try {
        const res = await fetch('/api/cadastro/listar');
        const pessoas = await res.json();
        const p = pessoas.find(pessoa => pessoa.idpessoa === id);

        if (p) {
            // Preenche os campos do formulário
            document.getElementById('nomepessoa').value = p.nomepessoa;
            document.getElementById('cpf').value = p.cpf;
            // Formata a data para o input date (AAAA-MM-DD)
            document.getElementById('nascimento').value = p.nascimento ? p.nascimento.split('T')[0] : '';
            document.getElementById('email').value = p.email || '';
            document.getElementById('telefone').value = p.telefone || '';
            document.getElementById('cargo').value = p.cargo || 'Operador';

            // Muda o título do modal e abre
            document.querySelector('#modalCadastro h2').innerText = "Editar Usuário";
            document.getElementById('modalCadastro').classList.remove('hidden');
        }
    } catch (err) {
        alert("Erro ao buscar dados do usuário");
    }
}

// 5. Função para deletar um usuário
async function deletarUsuario(id) {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;

    try {
        const res = await fetch(`/api/cadastro/${id}`, { method: 'DELETE' });
        if (res.ok) {
            alert("🗑️ Usuário removido!");
            carregarTabela();
        } else {
            alert("❌ Erro ao excluir");
        }
    } catch (err) {
        console.error(err);
        alert("⚠️ Erro de conexão ao excluir");
    }
}

// 6. Função auxiliar para fechar o modal e limpar tudo
function fecharEFinalizar() {
    usuarioIdEmEdicao = null;
    const modal = document.getElementById('modalCadastro');
    const form = document.getElementById('formCadastro');
    
    if (modal) modal.classList.add('hidden');
    if (form) form.reset();
    
    document.querySelector('#modalCadastro h2').innerText = "Cadastro de Usuário";
    carregarTabela();
}

function filtrarUsuarios() {
    const termo = document.getElementById('inputBusca').value.toLowerCase();
    const linhas = document.querySelectorAll('#tabela-usuarios-corpo tr');

    linhas.forEach(linha => {
        // Pega o texto da primeira coluna (Nome)
        const nome = linha.querySelector('td:first-child').innerText.toLowerCase();
        
        if (nome.includes(termo)) {
            linha.style.display = ""; // Mostra a linha
            linha.style.animation = "fadeIn 0.3s ease";
        } else {
            linha.style.display = "none"; // Esconde a linha
        }
    });
}

// Inicializa tudo
inicializarUsuarios();