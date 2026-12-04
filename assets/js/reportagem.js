/* =====================================================================
   DA SORTE AO DECLÍNIO · COMPORTAMENTO COMUM DAS REPORTAGENS
   ---------------------------------------------------------------------
   A página só precisa ter <main data-rep="rN"> e os blocos com os ids
   abaixo. Cor, número, câmera, navegação e posição saem do MAPA.
   ===================================================================== */

/* ---------- Dados: lê /data/arquivo.csv ---------- */
async function carregarCSV(nome) {
  try {
    /* cache padrão do navegador: no 4G, baixar o CSV de novo a cada visita atrasa o gráfico à toa */
    const r = await fetch(RAIZ + 'data/' + nome);
    if (r.ok) return lerCSV(await r.text());
  } catch (e) { /* cai na mensagem de erro abaixo */ }
  return null;
}
function lerCSV(texto) {          /* CSV com aspas e vírgulas dentro de campos */
  texto = texto.replace(/^\uFEFF/, '');   /* BOM do Excel ("CSV UTF-8"): o navegador já costuma tirar; garante */
  const cabeca = (texto.split(/\r?\n/, 1)[0] || '');
  const virgulas = (cabeca.match(/,/g) || []).length;
  const pontoEVirgula = (cabeca.match(/;/g) || []).length;
  /* Excel em português grava com ponto e vírgula; o gráfico só lê vírgula */
  if (!cabeca.trim() || pontoEVirgula > virgulas) return null;
  const linhas = []; let campo = '', linha = [], aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) { if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c; }
    else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  const cab = linhas.shift();
  if (!cab || cab.length < 2 || cab.some(k => !String(k).trim())) return null;
  const dados = linhas.filter(l => l.length > 1 && l.some(c => String(c).trim())).map(l => Object.fromEntries(cab.map((k, i) => [k, l[i]])));
  return dados.length ? dados : null;
}
function csvOk(linhas, colunas) {
  return Array.isArray(linhas) && linhas.length > 0 &&
    (!colunas || colunas.every(([k]) => Object.prototype.hasOwnProperty.call(linhas[0], k)));
}
/* Mensagem de erro/vazio (seção B) */
function erroGrafico(el) {
  const html = '<p class="erro-grafico">Este gráfico não carregou. Os mesmos dados estão no botão “Baixar dados”. ' +
    '<span class="legenda">Se você abriu o arquivo direto do computador, rode um servidor local (veja o README). Se a planilha foi salva com ponto e vírgula, grave de novo em CSV separado por vírgula, em UTF-8.</span></p>';
  if (el && el.tagName === 'TABLE') el.insertAdjacentHTML('beforebegin', html);
  else if (el) el.innerHTML = html;
}
/* Carrega um CSV, desenha e monta a tabela acessível; mostra erro se falhar */
async function graficoDeCSV(nome, elGrafico, desenhar, tabela, colunas) {
  const linhas = await carregarCSV(nome);
  if (!csvOk(linhas, colunas)) { erroGrafico(elGrafico); return null; }
  desenhar(linhas);
  if (tabela && colunas) Graficos.tabela(tabela, linhas, colunas);
  tornarRolaveisFocaveis();
  return linhas;
}

/* ---------- Scrollytelling: o passo ativo é o último cartão cujo topo
   passou da linha de leitura (55% da tela no computador, 65% no celular) ---------- */
const Scrolly = {
  /* opcoes.passoEmpilhado: estado do gráfico quando o scrollytelling vira sequência (padrão: o último
     passo; 0 deixa o gráfico como foi desenhado, sem destaque) */
  iniciar(caixa, aoMudar, opcoes) {
    opcoes = opcoes || {};
    const passos = $$('.passo-rep', caixa);
    let atual = null, quadro = 0, linha = 0, largura = 0;
    /* No celular, um painel fixo mais alto que 70% da tela nunca aparece inteiro e os cartões dos
       passos o cobrem (r2 e r4). Nesse caso o scrollytelling vira sequência: o gráfico fica parado
       no fluxo, já no estado final, e os passos vêm abaixo como texto corrido. */
    const fixo = $('.esquema-fixo', caixa);
    const empilhar = () => matchMedia('(max-width: 1023px)').matches && fixo && fixo.offsetHeight > innerHeight * 0.7;
    let empilhado = false;
    function modo() {
      caixa.classList.remove('scrolly-empilhado');
      empilhado = empilhar();
      caixa.classList.toggle('scrolly-empilhado', empilhado);
      if (!empilhado) return false;
      passos.forEach(p => p.classList.remove('ativo'));
      const n = opcoes.passoEmpilhado == null ? +passos[passos.length - 1].dataset.passo : opcoes.passoEmpilhado;
      if (n) aoMudar(n);
      atual = null;
      return true;
    }
    /* A linha de leitura só é recalculada quando a LARGURA muda. No celular, a barra de endereço
       que some e volta ao rolar altera innerHeight o tempo todo e fazia o passo ativo piscar. */
    function calcularLinha() {
      largura = innerWidth;
      linha = innerHeight * (matchMedia('(min-width: 1024px)').matches ? 0.55 : 0.65);
    }
    calcularLinha();
    addEventListener('resize', () => { if (innerWidth !== largura) { calcularLinha(); if (!modo() && !quadro) quadro = requestAnimationFrame(medir); } });
    function medir() {
      quadro = 0;
      if (empilhado) return;
      let n = +passos[0].dataset.passo;
      passos.forEach(p => { if (p.getBoundingClientRect().top < linha) n = +p.dataset.passo; });
      if (n !== atual) {
        atual = n;
        passos.forEach(p => p.classList.toggle('ativo', +p.dataset.passo === n));
        aoMudar(n);
      }
    }
    addEventListener('scroll', () => { if (!empilhado && !quadro) quadro = requestAnimationFrame(medir); }, { passive: true });
    if (!modo()) medir();
  }
};

/* ---------- Abertura, navegação e indicador de posição ---------- */
const VISTAS_CAMERA = {
  hs_r1: [140, 200, 680, 383], hs_r2: [320, 246, 320, 180], hs_r3: [416, 82, 320, 180],
  hs_r4: [300, 337, 360, 203], hs_r5: [226, 360, 320, 180], hs_r6: [0, 60, 400, 225]
};
function enquadrar(svg, vb) {
  svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
  const e = vb[2] / 960;
  $$('.mk', svg).forEach(m => m.setAttribute('transform', 'translate(' + m.dataset.x + ' ' + m.dataset.y + ') scale(' + e.toFixed(3) + ')'));
}

function iniciarReportagem() {
  iniciarComum();
  const main = $('main');
  const R = MAPA.reportagens.find(r => r.id === main.dataset.rep);
  const SETOR = setorDe(R), ORDEM = reportagensEmOrdem(), POS = ORDEM.indexOf(R);
  document.documentElement.style.setProperty('--cat', corCat(R));
  $('#eyebrow-rep').innerHTML = '<span class="quad-cat" style="background:' + corCat(R) + '"></span>Reportagem ' + R.numero + ' de ' + ORDEM.length + ' · ' + esc(SETOR.area);
  $$('.menu-item[data-abre="' + R.id + '"]').forEach(a => a.setAttribute('aria-current', 'page'));

  /* créditos e datas da abertura: aqui só entra quem escreveu a reportagem (campo rep de PROJETO.equipe); a equipe completa fica no rodapé e em Quem somos */
  $('#creditos-rep').innerHTML = [['Texto e reportagem', autores(R.id)]]
    .map(([f, n]) => esc(f) + ': ' + pend(n)).join(' · ');
  const publicado = $('#publicado-rep');
  if (/^\[/.test(PROJETO.publicado_em)) {
    const antes = publicado.previousSibling, depois = publicado.nextSibling;
    if (antes && antes.nodeType === 3) antes.textContent = antes.textContent.replace(/Publicado em\s*$/, '');
    if (depois && depois.nodeType === 3) depois.textContent = depois.textContent.replace(/^\s*·\s*/, '');
    publicado.remove();
  } else publicado.innerHTML = pend(PROJETO.publicado_em);
  const atualizado = $('#atualizado-rep');
  atualizado.textContent = PROJETO.atualizado_em;
  atualizado.dateTime = PROJETO.atualizado_em.split('/').reverse().join('-');
  Visitados.marcar(R.id);

  /* tempo de leitura (200 palavras por minuto) */
  const palavras = main.innerText.split(/\s+/).length;
  $('#tempo-leitura').textContent = 'leitura de ' + Math.max(1, Math.round(palavras / 200)) + ' min';

  /* 1. câmera da abertura: estádio inteiro → setor desta reportagem */
  const svgCam = $('#svg-camera');
  ativarEstadio(svgCam, null, { ajustar: false });   /* a câmera da abertura controla o tamanho dos marcadores */
  $('#' + (svgCam.id || 'estadio') + '-' + R.hotspot_estadio, svgCam).classList.add('atual');
  svgCam.setAttribute('inert', '');   /* ilustração: os números desta figura não são clicáveis */
  const vbFim = VISTAS_CAMERA[R.hotspot_estadio], vbIni = [0, 0, 960, 540];
  setTimeout(() => animar(1200, k => enquadrar(svgCam, vbIni.map((v, i) => v + (vbFim[i] - v) * k)), () => {
    $('#camera-legenda').textContent = 'Você está no setor ' + R.numero + ': ' + SETOR.area.toLowerCase() + '. ' + SETOR.microcopy;
  }), 500);

  /* 2. navegação anterior/próxima: sem anterior em r1 e sem próxima em r6 (o espaço some) */
  const ant = ORDEM[POS - 1], prox = ORDEM[POS + 1];
  const card = (r, classe, dir) => '<a class="card-nav ' + classe + '" data-abre="' + r.id + '" href="' + urlReportagem(r) + '">' +
    '<span class="dir">' + dir + '</span><span class="eyebrow"><span class="quad-cat" style="background:' + corCat(r) + ';display:inline-block;margin-right:6px"></span>' + r.numero + ' · ' + esc(setorDe(r).curto) + '</span>' +
    '<span class="tt">' + esc(r.titulo_provisorio) + '</span></a>';
  $('#nav-rep-grade').innerHTML = (ant ? card(ant, 'anterior', icone('arrow-left') + 'Reportagem anterior') : '') +
    (prox ? card(prox, 'proxima', 'Próxima reportagem ' + icone('arrow-right')) : '');
  $('#link-home').href = urlHome() + '#estadio';   /* só este botão vai direto à seção do estádio na home */

  /* 3. indicador de posição: o estádio esvazia e vira a trajetória da bola */
  const svgPos = $('#svg-posicao');
  const legPos = $('#legenda-pos');
  legPos.textContent = 'O estádio do dossiê. Role até aqui para ver o caminho das seis reportagens.';
  /* Este estádio fica no fim da página: só é desenhado quando o leitor está a ~1 tela de distância.
     (O <svg> já tem viewBox no HTML, então a altura da página não muda quando ele é montado.) */
  let morf = null;
  const montarPosicao = () => {
    if (morf) return morf;
    ativarEstadio(svgPos, null, { resize: false });
    $('#' + (svgPos.id || 'estadio') + '-' + R.hotspot_estadio, svgPos).classList.add('atual');
    morf = prepararMorfose(svgPos);
    centralizarRolagem(svgPos.parentElement);
    atualizarVisitados();
    return morf;
  };
  let feito = false;
  const transformar = () => {
    if (feito) return; feito = true;
    const m = montarPosicao();
    animar(1400, k => m.aplicar(k), () => {
      legPos.textContent = 'Você está no quique ' + R.numero + ' de ' + ORDEM.length + ': ' + R.titulo_provisorio + '. Os números abrem as outras reportagens.';
    });
  };
  if (movimentoReduzido() || !('IntersectionObserver' in window)) transformar();
  else {
    const pre = new IntersectionObserver(e => { if (e[0].isIntersecting) { pre.disconnect(); montarPosicao(); } }, { rootMargin: '100% 0px' });
    pre.observe(svgPos.parentElement);
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); transformar(); } }, { threshold: 0.4 });
    io.observe(svgPos.parentElement);   /* observa a moldura: no celular o SVG é mais largo que a tela */
  }
  nomearDownloads();
  atualizarVisitados();
  return R;
}

/* Todos os botões se chamam "Baixar dados (CSV)": na lista de links do leitor de tela, ninguém sabia
   de qual gráfico era cada um. O nome acessível ganha o título do gráfico; o texto na tela não muda. */
function nomearDownloads() {
  $$('a[download]').forEach(a => {
    if (a.hasAttribute('aria-label') || !/Baixar dados/.test(a.textContent)) return;
    const fig = a.closest('figure');
    /* gráfico de scrollytelling: a nota com o botão vem logo depois da seção que tem o título */
    const secao = !fig && a.closest('.grafico') && a.closest('.grafico').previousElementSibling;
    const tit = (fig && fig.querySelector('h3, h2')) || (secao && secao.querySelector('h2')) || intertituloAnterior(a);
    if (tit) a.setAttribute('aria-label', 'Baixar dados (CSV): ' + tit.textContent.trim());
  });
}
