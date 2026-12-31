const { page, base: b = '', slug } = document.body.dataset;
const main = document.querySelector('main');
const here = p => (page === p ? 'aria-current="page"' : '');

// Cabeçalho e menu
function renderHeader() {
  document.body.insertAdjacentHTML(
    'afterbegin',
    `
    <header>
      <a class="logo" href="${b}index.html">pagina inicial</a>
      <nav>
        <a ${here('home')} href="${b}index.html">Início</a>
        <a href="${b}index.html#mural">Mural</a>
        <a ${here('bots')} href="${b}bots.html">BOTs</a>
      </nav>
    </header>
    `
  );
}

// Carrega imagem do BOT tentando várias extensões
function carregarFoto(bot, container) {
  const extensoes = ['webp', 'jpg', 'jpeg', 'png'];
  const img = new Image();
  let tentativa = 0;

  img.alt = bot.nome;
  if (bot.foco && page !== 'bot') {
    img.style.objectPosition = bot.foco;
  }

  const tentarCarregar = () => {
    img.src = `${b}img/bots/${bot.slug}.${extensoes[tentativa]}`;
  };

  img.onerror = () => {
    tentativa++;
    if (tentativa < extensoes.length) {
      tentarCarregar();
    } else {
      img.outerHTML = `<span class="slot">Imagem pendente:<br>img/bots/${bot.slug}.*</span>`;
    }
  };

  container.append(img);
  tentarCarregar();
}

// Cria o HTML de um card de BOT (sem botão extra)
function criarCard(bot) {
  return `
    <li>
      <a class="card" href="${b}bots/${bot.slug}.html">
        <div class="arch"><span></span></div>
        <h2>${bot.nome}</h2>
      </a>
    </li>
  `;
}

// Página inicial: destaques + lightbox do mural
function renderHome() {
  const destaques = BOTS.slice(0, 4);

  main.insertAdjacentHTML(
    'beforeend',
    `
    <section class="destaques">
      <h2 class="t">Destaques</h2>
      <div class="strings"></div>
      <ul class="grid">${destaques.map(criarCard).join('')}</ul>
    </section>
    `
  );

  main.querySelectorAll('.destaques .arch span').forEach((el, i) => {
    carregarFoto(destaques[i], el);
  });

  // Lightbox para abrir a foto inteira e a legenda do Mural
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <dialog class="lightbox">
      <button type="button" class="btn fechar" aria-label="Fechar">Fechar</button>
      <img alt="">
      <p class="lightbox-legenda"></p>
    </dialog>
    `
  );

  const dlg = document.querySelector('.lightbox');
  const dlgImg = dlg.querySelector('img');
  const dlgLegenda = dlg.querySelector('.lightbox-legenda');

  document.querySelectorAll('.mural figure').forEach(fig => {
    const img = fig.querySelector('img');
    const legenda = fig.querySelector('figcaption')?.textContent || '';

    img.addEventListener('click', () => {
      dlgImg.src = img.src;
      dlgImg.alt = img.alt;
      dlgLegenda.textContent = legenda;
      dlg.showModal();
    });
  });

  dlg.querySelector('.fechar').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => {
    if (e.target === dlg) dlg.close();
  });
}

// Página de catálogo com todos os BOTs
function renderBots() {
  main.innerHTML = `
    <h1>BOTs</h1>
    <div class="strings"></div>
    <ul class="grid">${BOTS.map(criarCard).join('')}</ul>
  `;

  main.querySelectorAll('.arch span').forEach((el, i) => {
    carregarFoto(BOTS[i], el);
  });
}

// Página individual de um BOT
function renderBotDetalhe() {
  const i = BOTS.findIndex(x => x.slug === slug);
  const bot = BOTS[i];
  const anterior = BOTS.at(i - 1);
  const proximo = BOTS[(i + 1) % BOTS.length];

  main.innerHTML = `
    <article class="bot">
      <div class="art"></div>
      <div>
        <h1>${bot.nome}</h1>
        <div class="strings"></div>
        <p class="${bot.desc ? 'desc' : 'slot'}">
          ${bot.desc || `Descrição de ${bot.nome} pendente.<br>Preencha em js/bots.js`}
        </p>
        <nav class="pager">
          <a href="${anterior.slug}.html">Anterior: ${anterior.nome}</a>
          <a href="${proximo.slug}.html">Próximo: ${proximo.nome}</a>
        </nav>
      </div>
    </article>
  `;

  carregarFoto(bot, main.querySelector('.art'));
}

// Inicialização
renderHeader();
if (page === 'home') renderHome();
if (page === 'bots') renderBots();
if (page === 'bot') renderBotDetalhe();