const STORAGE_KEY = 'gmail_clone_artigos_favoritos';

// Elementos de navegação SPA
const botoesTab = document.querySelectorAll('.tab-btn');
const telasSpa = document.querySelectorAll('.tela-spa');
const contadorFav = document.getElementById('contador-fav');

// Elementos do Login
const formLogin = document.getElementById('form-login');
const inputEmail = document.getElementById('email');
const erroLogin = document.getElementById('erro-login');

// Elementos da Busca
const formBusca = document.getElementById('form-busca');
const inputBusca = document.getElementById('termo-busca');
const erroBusca = document.getElementById('erro-busca');
const statusBusca = document.getElementById('status-busca');
const listaResultados = document.getElementById('lista-resultados');

// Elementos dos Favoritos
const listaFavoritos = document.getElementById('lista-favoritos');

// ---------- 1. CONTROLE DE NAVEGAÇÃO SPA ----------
function abrirTela(idTela) {
  telasSpa.forEach(tela => {
    tela.classList.toggle('oculto-spa', tela.id !== idTela);
  });

  botoesTab.forEach(btn => {
    btn.classList.toggle('ativo', btn.dataset.alvo === idTela);
  });

  if (idTela === 'tela-favoritos') {
    renderizarFavoritos();
  }
}

botoesTab.forEach(btn => {
  btn.addEventListener('click', () => abrirTela(btn.dataset.alvo));
});

// Atalhos nos links de ajuda do login e rodapé
document.getElementById('link-ajuda-login').addEventListener('click', (e) => {
  e.preventDefault();
  abrirTela('tela-busca');
});

document.getElementById('rodape-ajuda').addEventListener('click', (e) => {
  e.preventDefault();
  abrirTela('tela-busca');
});

// ---------- 2. VALIDAÇÃO DO FORMULÁRIO DE LOGIN ----------
formLogin.addEventListener('submit', (e) => {
  e.preventDefault();
  const valor = inputEmail.value.trim();

  if (valor.length < 3) {
    erroLogin.textContent = 'Digite um e-mail ou telefone válido (mínimo de 3 caracteres).';
    inputEmail.classList.add('campo-invalido');
    return;
  }

  erroLogin.textContent = '';
  inputEmail.classList.remove('campo-invalido');
  alert(`Conta "${valor}" validada! Redirecionando para a área de artigos recomendados.`);
  abrirTela('tela-busca');
});

// ---------- 3. BUSCA NA SPACEFLIGHT NEWS API (AJAX / JSON) ----------
formBusca.addEventListener('submit', async (e) => {
  e.preventDefault();
  const termo = inputBusca.value.trim();

  // Validação exigida: não permitir vazio ou menos de 3 caracteres
  if (termo.length < 3) {
    erroBusca.textContent = 'A busca não pode ser vazia e deve ter pelo menos 3 caracteres.';
    inputBusca.classList.add('campo-invalido');
    return;
  }

  erroBusca.textContent = '';
  inputBusca.classList.remove('campo-invalido');
  statusBusca.textContent = 'Carregando artigos...';
  listaResultados.innerHTML = '';

  try {
    const endpoint = `https://api.spaceflightnewsapi.net/v4/articles/?search=${encodeURIComponent(termo)}&limit=9`;
    const resposta = await fetch(endpoint);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    const dados = await resposta.json();
    statusBusca.textContent = `${dados.results.length} artigo(s) encontrado(s) para "${termo}".`;
    renderizarResultados(dados.results);
  } catch (erro) {
    statusBusca.textContent = 'Erro ao buscar dados da API. Verifique sua conexão e tente novamente.';
  }
});

function renderizarResultados(artigos) {
  listaResultados.innerHTML = '';

  if (artigos.length === 0) {
    statusBusca.textContent = 'Nenhum artigo encontrado. Tente termos como "nasa", "mars" ou "rocket".';
    return;
  }

  const favoritosAtuais = obterFavoritos();

  artigos.forEach(artigo => {
    const jaSalvo = favoritosAtuais.some(fav => fav.id === artigo.id);
    const card = document.createElement('article');
    card.className = 'card-artigo';

    card.innerHTML = `
      <div>
        <img src="${artigo.image_url}" alt="Imagem do artigo" onerror="this.style.display='none'">
        <div class="fonte">${artigo.news_site}</div>
        <h3>${artigo.title}</h3>
        <p>${artigo.summary ? artigo.summary.substring(0, 110) + '...' : 'Sem resumo disponível.'}</p>
      </div>
      <div class="card-acoes">
        <a class="link" href="${artigo.url}" target="_blank" rel="noopener noreferrer">Ler matéria</a>
        <button type="button" class="btn-secundario btn-fav">
          ${jaSalvo ? 'Salvo ★' : 'Favoritar ☆'}
        </button>
      </div>
    `;

    const btnFav = card.querySelector('.btn-fav');
    btnFav.addEventListener('click', () => {
      salvarFavorito({
        id: artigo.id,
        title: artigo.title,
        news_site: artigo.news_site,
        summary: artigo.summary,
        image_url: artigo.image_url,
        url: artigo.url
      });
      btnFav.textContent = 'Salvo ★';
    });

    listaResultados.appendChild(card);
  });
}

// ---------- 4. PERSISTÊNCIA DE FAVORITOS (LOCALSTORAGE) ----------
function obterFavoritos() {
  const dados = localStorage.getItem(STORAGE_KEY);
  return dados ? JSON.parse(dados) : [];
}

function atualizarContador() {
  contadorFav.textContent = obterFavoritos().length;
}

function salvarFavorito(artigo) {
  const favoritos = obterFavoritos();
  if (!favoritos.some(item => item.id === artigo.id)) {
    favoritos.push(artigo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
    atualizarContador();
  }
}

function removerFavorito(id) {
  const atualizados = obterFavoritos().filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(atualizados));
  atualizarContador();
  renderizarFavoritos();
}

function renderizarFavoritos() {
  const favoritos = obterFavoritos();
  listaFavoritos.innerHTML = '';

  if (favoritos.length === 0) {
    listaFavoritos.innerHTML = '<p class="subtitulo">Você ainda não salvou nenhum artigo nos favoritos.</p>';
    return;
  }

  favoritos.forEach(artigo => {
    const card = document.createElement('article');
    card.className = 'card-artigo';

    card.innerHTML = `
      <div>
        <img src="${artigo.image_url}" alt="Imagem do artigo" onerror="this.style.display='none'">
        <div class="fonte">${artigo.news_site}</div>
        <h3>${artigo.title}</h3>
        <p>${artigo.summary ? artigo.summary.substring(0, 110) + '...' : ''}</p>
      </div>
      <div class="card-acoes">
        <a class="link" href="${artigo.url}" target="_blank" rel="noopener noreferrer">Ler matéria</a>
        <button type="button" class="btn-secundario btn-remover">Remover</button>
      </div>
    `;

    card.querySelector('.btn-remover').addEventListener('click', () => {
      removerFavorito(artigo.id);
    });

    listaFavoritos.appendChild(card);
  });
}

// Inicializa o contador ao abrir a página
document.addEventListener('DOMContentLoaded', atualizarContador);