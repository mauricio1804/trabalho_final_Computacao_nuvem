const API_URL = "https://toze3lm6aqf53hawkmh5zjygr40iisqh.lambda-url.us-east-2.on.aws/";
const FALLBACK_VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

let jogos = [];

const elements = {
  campeonatoFiltro: document.getElementById("campeonatoFiltro"),
  statusFiltro: document.getElementById("statusFiltro"),
  buscaFiltro: document.getElementById("buscaFiltro"),
  gamesGrid: document.getElementById("gamesGrid"),
  loadingState: document.getElementById("loadingState"),
  emptyState: document.getElementById("emptyState"),
  resultadoTexto: document.getElementById("resultadoTexto"),
  totalJogos: document.getElementById("totalJogos"),
  totalDisponiveis: document.getElementById("totalDisponiveis"),
  modal: document.getElementById("watchModal"),
  modalMessage: document.getElementById("modalMessage"),
  modalVideoLink: document.getElementById("modalVideoLink"),
  modalClose: document.querySelector(".modal-close")
};

async function carregarJogos() {
  elements.loadingState.classList.remove("hidden");
  elements.gamesGrid.innerHTML = "";

  try {
    jogos = await buscarJogosDaApi();
  } catch (error) {
    console.error("Falha ao buscar dados do DynamoDB.", error);
    elements.gamesGrid.innerHTML = "<p style='color:red;text-align:center'>Erro ao carregar jogos. Tente novamente.</p>";
    elements.loadingState.classList.add("hidden");
    return;
  }

  elements.loadingState.classList.add("hidden");
  preencherFiltroCampeonatos(jogos);
  atualizarResumo(jogos);
  renderizarJogos();
}

async function buscarJogosDaApi() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Erro ao carregar jogos: ${response.status}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : data.items || data.jogos || [];
}

function preencherFiltroCampeonatos(lista) {
  const campeonatos = [...new Set(lista.map((jogo) => jogo.campeonato).filter(Boolean))].sort();

  elements.campeonatoFiltro.innerHTML = '<option value="todos">Todos</option>';
  campeonatos.forEach((campeonato) => {
    const option = document.createElement("option");
    option.value = campeonato;
    option.textContent = campeonato;
    elements.campeonatoFiltro.appendChild(option);
  });
}

function atualizarResumo(lista) {
  elements.totalJogos.textContent = lista.length;
  elements.totalDisponiveis.textContent = lista.filter(
    (jogo) => jogo.status === "Disponivel" || jogo.status === "Ao Vivo"
  ).length;
}

function renderizarJogos() {
  const campeonato = elements.campeonatoFiltro.value;
  const status = elements.statusFiltro.value;
  const busca = normalizarTexto(elements.buscaFiltro.value);

  const filtrados = jogos.filter((jogo) => {
    const correspondeCampeonato = campeonato === "todos" || jogo.campeonato === campeonato;
    const correspondeStatus = status === "todos" || jogo.status === status;
    const times = normalizarTexto(`${jogo.time_casa} ${jogo.time_visitante} ${jogo.titulo}`);
    const correspondeBusca = !busca || times.includes(busca);

    return correspondeCampeonato && correspondeStatus && correspondeBusca;
  });

  elements.gamesGrid.innerHTML = "";
  elements.emptyState.classList.toggle("hidden", filtrados.length > 0);
  elements.resultadoTexto.textContent = `${filtrados.length} jogo(s) encontrado(s)`;

  filtrados.forEach((jogo) => {
    elements.gamesGrid.appendChild(criarCardJogo(jogo));
  });
}

function criarCardJogo(jogo) {
  const card = document.createElement("article");
  card.className = "game-card";

  const statusClass = {
    "Ao Vivo": "live",
    "Disponivel": "available",
    "Em Breve": "soon"
  }[jogo.status] || "";

  const dataFormatada = formatarData(jogo.data);
  const placar = jogo.placar && jogo.placar.trim() ? jogo.placar : "A definir";
  const podeAssistir = jogo.status === "Disponivel" || jogo.status === "Ao Vivo";

  card.innerHTML = `
    <div class="thumb-wrap">
      <img src="${escaparHtml(jogo.url_thumb || "")}" alt="${escaparHtml(jogo.titulo)}" loading="lazy" />
      <span class="status-badge ${statusClass}">${escaparHtml(jogo.status)}</span>
    </div>
    <div class="game-content">
      <div>
        <h3>${escaparHtml(jogo.titulo)}</h3>
      </div>
      <ul class="meta-list">
        <li><strong>Campeonato:</strong> ${escaparHtml(jogo.campeonato)}</li>
        <li><strong>Data:</strong> ${dataFormatada} às ${escaparHtml(jogo.horario || "--:--")}</li>
        <li><strong>Placar:</strong> ${escaparHtml(placar)}</li>
      </ul>
      <p class="game-description">${escaparHtml(jogo.descricao || "Partida cadastrada na KickStream.")}</p>
      <div class="card-footer">
        <span class="rating">★ ${Number(jogo.avaliacao || 0).toFixed(1)}</span>
        <button class="watch-button" type="button" ${podeAssistir ? "" : "disabled"}>
          ${podeAssistir ? "Assistir" : "Em breve"}
        </button>
      </div>
    </div>
  `;

  const button = card.querySelector(".watch-button");
  if (podeAssistir) {
    button.addEventListener("click", () => abrirPlayer(jogo));
  }

  return card;
}

function abrirPlayer(jogo) {
  const videoUrl = jogo.url_video || FALLBACK_VIDEO_URL;
  elements.modalMessage.textContent = `${jogo.titulo} está pronto para reprodução. Neste projeto, o player é mockado e aponta para um vídeo público.`;
  elements.modalVideoLink.href = videoUrl;
  elements.modal.classList.remove("hidden");
}

function fecharPlayer() {
  elements.modal.classList.add("hidden");
}

function formatarData(dataIso) {
  if (!dataIso) return "Data não informada";
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function escaparHtml(valor) {
  return String(valor || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

elements.campeonatoFiltro.addEventListener("change", renderizarJogos);
elements.statusFiltro.addEventListener("change", renderizarJogos);
elements.buscaFiltro.addEventListener("input", renderizarJogos);
elements.modalClose.addEventListener("click", fecharPlayer);
elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) fecharPlayer();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") fecharPlayer();
});

carregarJogos();
