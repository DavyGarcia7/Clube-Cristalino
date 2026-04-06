let filtroInicio = "";
let filtroFim = "";

// 🔹 FORMATA MOEDA
function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// ==================== CARREGAR TRANSAÇÕES ====================
async function carregarTransacoes() {
  let url = "/api/transacoes";

  if (filtroInicio && filtroFim) {
    url += `?inicio=${filtroInicio}&fim=${filtroFim}`;
  }

  const res = await fetch(url);
  const dados = await res.json();

  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  dados.forEach((t) => {
    const div = document.createElement("div");
    div.classList.add("item");

    const tipoClasse = t.tipo === "entrada" ? "receita" : "despesa";
    const dataFormatada = new Date(t.data_movimento).toLocaleDateString("pt-BR");

    div.innerHTML = `
      <span>${dataFormatada} - ${t.descricao}</span>
      <span class="${tipoClasse}">${formatarMoeda(t.valor)}</span>
      <button onclick="excluir(${t.id})">🗑</button>
    `;

    lista.appendChild(div);
  });
}

// ==================== CARREGAR BALANÇO ====================
async function carregarBalanco() {
  let url = "/api/balanco";

  if (filtroInicio && filtroFim) {
    url += `?inicio=${filtroInicio}&fim=${filtroFim}`;
  }

  const res = await fetch(url);
  const dados = await res.json();

  const entradas = Number(dados.total_entradas || 0);
  const saidas = Number(dados.total_saidas || 0);
  const saldo = Number(dados.saldo || 0);

  document.getElementById("saldo").innerText = formatarMoeda(saldo);
  document.getElementById("totalFooter").innerText = formatarMoeda(saldo);

  if (document.getElementById("totalEntradas")) {
    document.getElementById("totalEntradas").innerText = formatarMoeda(entradas);
  }

  if (document.getElementById("totalSaidas")) {
    document.getElementById("totalSaidas").innerText = formatarMoeda(saidas);
  }
}

// ==================== EXCLUIR ====================
async function excluir(id) {
  if (!confirm("Deseja excluir esta transação?")) return;

  await fetch(`/api/transacao/${id}`, {
    method: "DELETE",
  });

  carregarTransacoes();
  carregarBalanco();
}

// ==================== FILTRO ====================
function aplicarFiltro() {
  filtroInicio = document.getElementById("inicio").value;
  filtroFim = document.getElementById("fim").value;

  carregarTransacoes();
  carregarBalanco();
}

// ==================== PDF ====================
function exportarPDF() {
  const nome = prompt("Nome do arquivo:");
  if (!nome) return;

  let url = `/api/exportar-pdf?nome=${nome}`;

  if (filtroInicio && filtroFim) {
    url += `&inicio=${filtroInicio}&fim=${filtroFim}`;
  }

  window.open(url);
}

// ==================== MODAL ====================
document.getElementById("form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const tipo = document.getElementById("tipo").value;
  const descricao = document.getElementById("descricao").value;
  const valor = document.getElementById("valor").value;

  await fetch("/api/transacao", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      tipo, 
      descricao, 
      valor,
      data_movimento: new Date()
    }),
  });

  fecharModal();
  carregarTransacoes();
  carregarBalanco();
});

function abrirModal() {
  document.getElementById("modal").style.display = "flex";
}

function fecharModal() {
  document.getElementById("modal").style.display = "none";
  document.getElementById("form").reset();
}

// ==================== INICIALIZAÇÃO ====================

document.getElementById("formCSV").addEventListener("submit", async (e) => {
  e.preventDefault();

  const arquivo = document.getElementById("arquivoCSV").files[0];

  const formData = new FormData();
  formData.append("arquivo", arquivo);

  await fetch("/api/importar-csv", {
    method: "POST",
    body: formData
  });

  alert("Importado com sucesso!");
  carregarTransacoes();
  carregarBalanco();
});

carregarTransacoes();
carregarBalanco();