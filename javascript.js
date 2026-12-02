// ============================================================
// 1. VARIÁVEIS (pegando os elementos do HTML)
// ============================================================

// Nome da chave usada para guardar os favoritos no localStorage
const CHAVE_FAVORITOS = 'artigos_favoritos';

// Pega as três telas da página
const telaLogin = document.getElementById('tela-login');
const telaBusca = document.getElementById('tela-busca');
const telaFavoritos = document.getElementById('tela-favoritos');

// Pega os três botões do menu
const btnLogin = document.getElementById('btn-login');
const btnBusca = document.getElementById('btn-busca');
const btnFavoritos = document.getElementById('btn-favoritos');

// Guarda as telas e os botões em listas (a mesma posição = mesma tela)
const telas = [telaLogin, telaBusca, telaFavoritos];
const botoes = [btnLogin, btnBusca, btnFavoritos];

// Pega o número que mostra quantos favoritos existem
const contadorFav = document.getElementById('contador-fav');

// Pega os elementos do formulário de login
const formLogin = document.getElementById('form-login');
const inputEmail = document.getElementById('email');
const erroLogin = document.getElementById('erro-login');

// Pega os elementos do formulário de busca
const formBusca = document.getElementById('form-busca');
const inputBusca = document.getElementById('termo-busca');
const erroBusca = document.getElementById('erro-busca');
const statusBusca = document.getElementById('status-busca');
const listaResultados = document.getElementById('lista-resultados');

// Pega a área onde os favoritos serão mostrados
const listaFavoritos = document.getElementById('lista-favoritos');

// ============================================================
// 2. TROCA DE TELAS (SPA)
// ============================================================

// Função que mostra só a tela escolhida (0 = login, 1 = busca, 2 = favoritos)
function mostrarTela(indice) {
  // Passa por todas as telas, uma por uma
  for (let i = 0; i < telas.length; i++) {
    // Se for a tela escolhida
    if (i === indice) {
      // Mostra a tela tirando a classe que esconde
      telas[i].classList.remove('escondido');
      // Deixa o botão correspondente com a aparência de ativo
      botoes[i].classList.add('ativo');
    } else {
      // Esconde as outras telas adicionando a classe que esconde
      telas[i].classList.add('escondido');
      // Tira a aparência de ativo dos outros botões
      botoes[i].classList.remove('ativo');
    }
  }

  // Se a tela escolhida for a de favoritos
  if (indice === 2) {
    // Atualiza a lista de favoritos na tela
    mostrarFavoritos();
  }
}

// Quando clicar no botão "Login", mostra a tela 0
btnLogin.addEventListener('click', function () {
  mostrarTela(0);
});

// Quando clicar no botão "Artigos Recomendados", mostra a tela 1
btnBusca.addEventListener('click', function () {
  mostrarTela(1);
});

// Quando clicar no botão "Meus Favoritos", mostra a tela 2
btnFavoritos.addEventListener('click', function () {
  mostrarTela(2);
});

// Quando clicar no link de ajuda do login
document.getElementById('link-ajuda-login').addEventListener('click', function (evento) {
  // Impede o link de recarregar a página
  evento.preventDefault();
  // Mostra a tela de busca
  mostrarTela(1);
});

// Quando clicar no link de ajuda do rodapé
document.getElementById('rodape-ajuda').addEventListener('click', function (evento) {
  // Impede o link de recarregar a página
  evento.preventDefault();
  // Mostra a tela de busca
  mostrarTela(1);
});

// ============================================================
// 3. VALIDAÇÃO DO LOGIN
// ============================================================

// Quando o formulário de login for enviado
formLogin.addEventListener('submit', function (evento) {
  // Impede o formulário de recarregar a página
  evento.preventDefault();

  // Pega o que foi digitado, sem espaços no começo e no fim
  const valor = inputEmail.value.trim();

  // 1. Se tiver menos de 3 caracteres
  if (valor.length < 3) {
    // Mostra a mensagem de erro
    erroLogin.textContent = 'Digite um e-mail válido (mínimo de 3 caracteres).';
    // Deixa o campo com a borda vermelha
    inputEmail.classList.add('campo-invalido');
    // Para a função aqui
    return;
  }
// 2. Verifica se contém o caractere '@'
if (!valor.includes('@')) {
  erroLogin.textContent = 'O e-mail deve conter o símbolo "@".';
  inputEmail.classList.add('campo-invalido');
  return;
}
  // Se chegou aqui, está tudo certo: limpa a mensagem de erro
  erroLogin.textContent = '';
  // Tira a borda vermelha do campo
  inputEmail.classList.remove('campo-invalido');
  // Vai para a tela de busca
  mostrarTela(1);
});

// ============================================================
// 4. BUSCA NA API (AJAX com fetch)
// ============================================================

// Quando o formulário de busca for enviado (async porque usa await dentro)
formBusca.addEventListener('submit', async function (evento) {
  // Impede o formulário de recarregar a página
  evento.preventDefault();

  // Pega o termo digitado, sem espaços no começo e no fim
  const termo = inputBusca.value.trim();

  // Se o termo estiver vazio ou tiver menos de 3 caracteres
  if (termo.length < 3) {
    // Mostra a mensagem de erro
    erroBusca.textContent = 'A busca deve ter pelo menos 3 caracteres.';
    // Deixa o campo com a borda vermelha
    inputBusca.classList.add('campo-invalido');
    // Para a função aqui
    return;
  }

  // Limpa a mensagem de erro
  erroBusca.textContent = '';
  // Tira a borda vermelha do campo
  inputBusca.classList.remove('campo-invalido');
  // Avisa o usuário que está carregando
  statusBusca.textContent = 'Carregando artigos...';
  // Limpa os resultados da busca anterior
  listaResultados.innerHTML = '';

  // Tenta fazer a requisição (se der erro, cai no catch)
  try {
    // Monta o endereço da API enviando o termo e o limite de 9 resultados
    const url = 'https://api.spaceflightnewsapi.net/v4/articles/?search=' + termo + '&limit=9';

    // Faz a requisição e espera a resposta chegar
    const resposta = await fetch(url);

    // Converte a resposta de JSON para objeto JavaScript e espera terminar
    const dados = await resposta.json();

    // Pega a lista de artigos que veio dentro de "results"
    const artigos = dados.results;

    // Se a lista veio vazia
    if (artigos.length === 0) {
      // Avisa que não encontrou nada
      statusBusca.textContent = 'Nenhum artigo encontrado. Tente "nasa", "mars" ou "rocket".';
      // Para a função aqui
      return;
    }

    // Mostra quantos artigos foram encontrados
    statusBusca.textContent = artigos.length + ' artigo(s) encontrado(s) para "' + termo + '".';

    // Passa por cada artigo da lista
    for (let i = 0; i < artigos.length; i++) {
      // Cria o card do artigo (false = não é da lista de favoritos)
      const card = criarCard(artigos[i], false);
      // Coloca o card na tela
      listaResultados.appendChild(card);
    }
  } catch (erro) {
    // Se deu erro (ex.: sem internet), avisa o usuário
    statusBusca.textContent = 'Erro ao buscar os artigos. Tente novamente.';
  }
});

// ============================================================
// 5. CRIAÇÃO DOS CARDS
// ============================================================

// Função que monta o card de um artigo (ehFavorito = true na tela de favoritos)
function criarCard(artigo, ehFavorito) {
  // Cria o card (tag article) e dá a classe para o CSS estilizar
  const card = document.createElement('article');
  card.className = 'card-artigo';

  // Cria a imagem do artigo
  const imagem = document.createElement('img');
  // Define o endereço da imagem
  imagem.src = artigo.image_url;
  // Define o texto alternativo (acessibilidade) usando o título do artigo
  imagem.alt = artigo.title;

  // Cria o texto com o nome do site da notícia
  const fonte = document.createElement('div');
  fonte.className = 'fonte';
  fonte.textContent = artigo.news_site;

  // Cria o título do artigo
  const titulo = document.createElement('h3');
  titulo.textContent = artigo.title;

  // Cria o parágrafo do resumo
  const resumo = document.createElement('p');
  // Guarda o resumo (ou um texto padrão se não existir)
  let textoResumo = artigo.summary || 'Sem resumo disponível.';
  // Se o resumo for grande, corta em 110 caracteres e coloca "..."
  if (textoResumo.length > 110) {
    textoResumo = textoResumo.substring(0, 110) + '...';
  }
  resumo.textContent = textoResumo;

  // Cria a área que guarda o link e o botão
  const acoes = document.createElement('div');
  acoes.className = 'card-acoes';

  // Cria o link para ler a matéria completa
  const link = document.createElement('a');
  link.className = 'link';
  // Define para onde o link vai
  link.href = artigo.url;
  // Abre o link em uma nova aba
  link.target = '_blank';
  // Por segurança, impede a nova aba de acessar a nossa página
  link.rel = 'noopener noreferrer';
  link.textContent = 'Ler matéria';

  // Cria o botão do card
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn-secundario';

  // Se o card é da tela de favoritos
  if (ehFavorito) {
    // O botão serve para remover
    botao.textContent = 'Remover';
    // Deixa o botão vermelho
    botao.classList.add('btn-remover');
    // Quando clicar no botão
    botao.addEventListener('click', function () {
      // Remove o artigo dos favoritos pelo id
      removerFavorito(artigo.id);
    });
  } else {
    // Se não, o botão serve para favoritar
    // Se o artigo já estiver salvo, mostra "Salvo", senão mostra "Favoritar"
    if (jaEhFavorito(artigo.id)) {
      botao.textContent = 'Salvo ★';
    } else {
      botao.textContent = 'Favoritar ☆';
    }
    // Quando clicar no botão
    botao.addEventListener('click', function () {
      // Salva o artigo nos favoritos
      salvarFavorito(artigo);
      // Troca o texto do botão para "Salvo"
      botao.textContent = 'Salvo ★';
    });
  }

  // Coloca o link e o botão dentro da área de ações
  acoes.appendChild(link);
  acoes.appendChild(botao);

  // Coloca todas as partes dentro do card, na ordem em que aparecem
  card.appendChild(imagem);
  card.appendChild(fonte);
  card.appendChild(titulo);
  card.appendChild(resumo);
  card.appendChild(acoes);

  // Devolve o card pronto
  return card;
}

// ============================================================
// 6. FAVORITOS (localStorage)
// ============================================================

// Função que lê a lista de favoritos guardada no navegador
function pegarFavoritos() {
  // Tenta ler (se o dado estiver corrompido, cai no catch)
  try {
    // Pega o texto guardado no localStorage
    const texto = localStorage.getItem(CHAVE_FAVORITOS);
    // Se não tiver nada guardado, devolve uma lista vazia
    if (texto === null) {
      return [];
    }
    // Converte o texto para lista e devolve
    return JSON.parse(texto);
  } catch (erro) {
    // Se deu erro, devolve uma lista vazia
    return [];
  }
}

// Função que confere se um artigo já está nos favoritos
function jaEhFavorito(id) {
  // Pega a lista de favoritos
  const favoritos = pegarFavoritos();
  // Passa por cada favorito
  for (let i = 0; i < favoritos.length; i++) {
    // Se o id for igual, o artigo já está salvo
    if (favoritos[i].id === id) {
      return true;
    }
  }
  // Se não achou nenhum igual, não está salvo
  return false;
}

// Função que atualiza o número do contador no menu
function atualizarContador() {
  // Mostra a quantidade de itens da lista de favoritos
  contadorFav.textContent = pegarFavoritos().length;
}

// Função que salva um artigo nos favoritos
function salvarFavorito(artigo) {
  // Se o artigo já estiver salvo, não faz nada
  if (jaEhFavorito(artigo.id)) {
    return;
  }

  // Pega a lista atual de favoritos
  const favoritos = pegarFavoritos();

  // Guarda só os dados que vamos usar
  const novoFavorito = {
    id: artigo.id,
    title: artigo.title,
    news_site: artigo.news_site,
    summary: artigo.summary,
    image_url: artigo.image_url,
    url: artigo.url
  };

  // Adiciona o novo favorito na lista
  favoritos.push(novoFavorito);
  // Converte a lista para texto e guarda no localStorage
  localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(favoritos));
  // Atualiza o contador do menu
  atualizarContador();
}

// Função que remove um artigo dos favoritos
function removerFavorito(id) {
  // Pega a lista atual de favoritos
  const favoritos = pegarFavoritos();
  // Cria uma lista nova, que começa vazia
  const novaLista = [];

  // Passa por cada favorito
  for (let i = 0; i < favoritos.length; i++) {
    // Se o id for diferente do que queremos remover
    if (favoritos[i].id !== id) {
      // Mantém o favorito na lista nova
      novaLista.push(favoritos[i]);
    }
  }

  // Guarda a lista nova no localStorage
  localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(novaLista));
  // Atualiza o contador do menu
  atualizarContador();
  // Atualiza a lista na tela
  mostrarFavoritos();
}

// Função que mostra os favoritos na tela
function mostrarFavoritos() {
  // Pega a lista de favoritos
  const favoritos = pegarFavoritos();
  // Limpa a área antes de desenhar de novo
  listaFavoritos.innerHTML = '';

  // Se não tiver nenhum favorito
  if (favoritos.length === 0) {
    // Cria um parágrafo com um aviso
    const aviso = document.createElement('p');
    aviso.className = 'subtitulo';
    aviso.textContent = 'Você ainda não salvou nenhum artigo nos favoritos.';
    // Coloca o aviso na tela
    listaFavoritos.appendChild(aviso);
    // Para a função aqui
    return;
  }

  // Passa por cada favorito
  for (let i = 0; i < favoritos.length; i++) {
    // Cria o card (true = é da lista de favoritos)
    const card = criarCard(favoritos[i], true);
    // Coloca o card na tela
    listaFavoritos.appendChild(card);
  }
}

// ============================================================
// 7. INÍCIO
// ============================================================

// Quando a página abrir, atualiza o contador do menu
atualizarContador();
