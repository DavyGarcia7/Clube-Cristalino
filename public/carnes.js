function inicializarCarnes() {
    const form = document.getElementById("formGestaoCarnes");

    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            
            // Captura explicitamente o ID manual para evitar valor 'null'
            const idDigitado = document.getElementById("reg_idcarne").value;

            const payload = {
                idcarne: parseInt(idDigitado),
                num1: parseInt(document.getElementById("reg_num1").value) || 0,
                num2: parseInt(document.getElementById("reg_num2").value) || 0,
                num3: parseInt(document.getElementById("reg_num3").value) || 0,
                num4: parseInt(document.getElementById("reg_num4").value) || 0,
                num5: parseInt(document.getElementById("reg_num5").value) || 0
            };

            try {
                const res = await fetch('/api/carnes/completo', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (res.ok) {
                    alert("✅ Registro " + payload.idcarne + " processado com sucesso!");
                    form.reset();
                    carregarTabelaCarnes();
                } else {
                    const errorData = await res.json();
                    alert("❌ Erro: " + errorData.erro);
                }
            } catch (err) {
                alert("⚠️ Erro de conexão com o servidor.");
            }
        };
    }
    carregarTabelaCarnes();
}

async function carregarTabelaCarnes() {
    const corpo = document.getElementById('tabela-carnes-corpo');
    if (!corpo) return;

    try {
        const response = await fetch('/api/carnes/listar');
        const dados = await response.json();
        
        corpo.innerHTML = dados.map(item => `
            <tr class="border-b hover:bg-slate-50 transition-colors">
                <td class="p-4 font-bold text-indigo-700">#${item.idcarne}</td>
                <td class="p-4 text-slate-600">${item.num1}, ${item.num2}, ${item.num3}...</td>
                <td class="p-4 flex gap-3">
                    <button onclick='prepararEdicaoCarne(${JSON.stringify(item)})' class="hover:scale-125 transition-transform">✏️</button>
                    <button onclick="deletarCarne(${item.idcarne})" class="hover:scale-125 transition-transform">🗑️</button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Erro ao listar:", err);
    }
}

window.prepararEdicaoCarne = (item) => {
    document.getElementById("reg_idcarne").value = item.idcarne;
    document.getElementById("reg_num1").value = item.num1;
    document.getElementById("reg_num2").value = item.num2;
    document.getElementById("reg_num3").value = item.num3;
    document.getElementById("reg_num4").value = item.num4;
    document.getElementById("reg_num5").value = item.num5;
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deletarCarne = async (id) => {
    if (!confirm(`Deseja excluir o carnê #${id}?`)) return;
    await fetch(`/api/carnes/${id}`, { method: 'DELETE' });
    carregarTabelaCarnes();
};

document.addEventListener("DOMContentLoaded", inicializarCarnes);