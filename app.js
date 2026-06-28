const API_URL = "https://toze3lm6aqf53hawkmh5zjygr40iisqh.lambda-url.us-east-2.on.aws/";
const FALLBACK_VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

const mockJogos = [
  {
    jogoId: "J001",
    titulo: "Flamengo x Fluminense",
    campeonato: "Campeonato Carioca",
    data: "2025-03-15",
    horario: "16:00",
    time_casa: "Flamengo",
    time_visitante: "Fluminense",
    placar: "3 x 1",
    status: "Disponível",
    duracao_min: 110,
    avaliacao: 4.8,
    descricao: "Clássico carioca válido pela fase de grupos do Cariocão 2025.",
    url_thumb: "https://via.placeholder.com/600x340/151515/e50914?text=FLA+x+FLU",
    url_video: "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
  },
  {
    jogoId: "J002",
    titulo: "Palmeiras x Corinthians",
    campeonato: "Campeonato Paulista",
    data: "2025-04-02",
    horario: "20:30",
    time_casa: "Palmeiras",
    time_visitante: "Corinthians",
    placar: "1 x 1",
    status: "Disponível",
    duracao_min: 103,
    avaliacao: 4.6,
    descricao: "Derby paulista com disputa intensa no meio-campo e decisão nos minutos finais.",
    url_thumb: "https://via.placeholder.com/600x340/152019/ffffff?text=PAL+x+COR"
  },
  {
    jogoId: "J003",
    titulo: "Brasil x Argentina",
    campeonato: "Eliminatórias",
    data: "2025-06-11",
    horario: "21:00",
    time_casa: "Brasil",
    time_visitante: "Argentina",
    placar: "",
    status: "Ao Vivo",
    duracao_min: 0,
    avaliacao: 4.9,
    descricao: "Confronto continental com transmissão em andamento no catálogo da KickStream.",
    url_thumb: "https://via.placeholder.com/600x340/10213a/ffffff?text=BRA+x+ARG"
  },
  {
    jogoId: "J004",
    titulo: "Real Madrid x Barcelona",
    campeonato: "La Liga",
    data: "2025-09-27",
    horario: "17:00",
    time_casa: "Real Madrid",
    time_visitante: "Barcelona",
    placar: "",
    status: "Em Breve",
    duracao_min: 0,
    avaliacao: 4.7,
    descricao: "El Clásico agendado para entrar no catálogo assim que estiver disponível.",
    url_thumb: "https://via.placeholder.com/600x340/1b1726/ffffff?text=RMA+x+BAR"
  },
  {
    jogoId: "J005",
    titulo: "Manchester City x Liverpool",
    campeonato: "Premier League",
    data: "2025-05-18",
    horario: "12:30",
    time_casa: "Manchester City",
    time_visitante: "Liverpool",
    placar: "2 x 2",
    status: "Disponível",
    duracao_min: 108,
    avaliacao: 4.5,
    descricao: "Jogo de alta intensidade pela reta final da Premier League.",
    url_thumb: "https://via.placeholder.com/600x340/101820/ffffff?text=MCI+x+LIV"
  },
  {
    jogoId: "J006",
    titulo: "Cruzeiro x Atlético-MG",
    campeonato: "Campeonato Mineiro",
    data: "2025-07-06",
    horario: "18:00",
    time_casa: "Cruzeiro",
    time_visitante: "Atlético-MG",
    placar: "",
    status: "Em Breve",
    duracao_min: 0,
    avaliacao: 4.4,
    descricao: "Clássico mineiro cadastrado para exibição futura.",
    url_thumb: "https://via.placeholder.com/600x340/112f51/ffffff?text=CRU+x+CAM"
  }
];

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
    jogos = API_URL ? await buscarJogosDaApi() : mockJogos;
  } catch (error) {
    console.warn("Falha ao buscar API. Usando dados locais.", error);
    jogos = mockJogos;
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
    (jogo) => jogo.status === "Disponível" || jogo.status === "Ao Vivo"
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
    "Disponível": "available",
    "Em Breve": "soon"
  }[jogo.status] || "";

  const dataFormatada = formatarData(jogo.data);
  const placar = jogo.placar && jogo.placar.trim() ? jogo.placar : "A definir";
  const podeAssistir = jogo.status === "Disponível" || jogo.status === "Ao Vivo";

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
  if (!dataIso) {
    return "Data não informada";
  }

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
  if (event.target === elements.modal) {
    fecharPlayer();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    fecharPlayer();
  }
});

carregarJogos();
