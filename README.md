# Da Sorte ao Declínio · Dossiê das bets no futebol

Dossiê de jornalismo de dados em seis reportagens sobre o dinheiro das casas de apostas no futebol brasileiro, de 2018 (legalização da aposta de quota fixa) a setembro de 2026 (MP 1.394, em análise no Congresso).

Trabalho da disciplina **Narrativas Inovadoras com Dados na Comunicação Digital** (2026.2) · UFPE, numa parceria entre o Centro de Artes e Comunicação (CAC) e o Centro de Informática (CIn).

- 🌐 **Site publicado:** https://julianaserafims.github.io/innovative-data-driven-narratives-2026-2/
- 👥 **Equipe e créditos:** página `quem-somos.html` (os nomes vêm de `PROJETO.equipe`, em `assets/js/mapa-narrativo.js`)
- 📊 **Dados:** todos os CSV usados nos gráficos estão em `data/`; a metodologia e as fontes estão em `metodologia.html`

---

## Sumário

- [As reportagens](#as-reportagens)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Rodar no seu computador](#rodar-no-seu-computador)
- [Como editar sem quebrar nada](#como-editar-sem-quebrar-nada)
- [Conferir antes de publicar](#conferir-antes-de-publicar)
- [Fluxo de contribuição (Git)](#fluxo-de-contribuição-git)
- [Publicação](#publicação)
- [Orientação](#orientação)
- [Licenças](#licenças)

---

## As reportagens

| # | Título | Do que trata | Dados (`data/`) |
|---|--------|--------------|-----------------|
| 1 | A civilização das apostas | O que são as apostas esportivas e como elas surgiram | `r1-marcos-legais.csv` |
| 2 | O mal na raiz | Como as bets viraram pilares dos clubes e expõem a má gestão do futebol brasileiro | `r2-serie-a-2026.csv`, `r2-pernambuco.csv` |
| 3 | Atenção para o toque de 5 segundos | Como as bets chegaram, se consolidaram e sumiram na mídia e no jornalismo esportivos | `r3-*.csv` |
| 4 | Muito além das placas | Como as bets ocuparam espaço nas competições do futebol brasileiro | `r4-*.csv` |
| 5 | Do jogo do bicho ao tigrinho | A trajetória da regulamentação das bets no Brasil | `r5-*.csv` |
| 6 | O rosto por trás do jogo | Como as bets transformam a coletividade da torcida em estratégia comercial | `r6-*.csv` |

A linha do tempo geral da home usa `data/linha-do-tempo-geral.csv`.

## Estrutura do projeto

```
index.html                     Página inicial (a bola que perde o quique + o estádio)
reportagens/r1.html … r6.html  As seis reportagens
metodologia.html               Metodologia, fontes e lista de dados
quem-somos.html                Equipe, disciplina e orientação

data/*.csv                     TODOS os dados dos gráficos (abrem no Excel ou no Google Planilhas)

assets/js/mapa-narrativo.js    Textos compartilhados: títulos, linhas finas, equipe, créditos, aviso
assets/js/site.js              Cabeçalho, menu, rodapé, som, estádio e trajetória
assets/js/home.js              Comportamento da página inicial
assets/js/graficos.js          Tipos de gráfico (barras, camisas, pontos, linha do tempo, matriz)
assets/js/reportagem.js        Abertura com câmera, scrollytelling e navegação das reportagens
assets/tokens.json             Cores, fontes e espaços (fonte da verdade do design)
assets/css/tokens.css          Gerado a partir de tokens.json (NÃO edite à mão)
assets/css/site.css            Estilos do site
assets/img/                    Favicons e imagens das reportagens

ferramentas/gerar-tokens.py    Regenera tokens.css a partir de tokens.json
ferramentas/conferir-dados.py  Confere CSVs e pendências antes de publicar
```

O site é **estático**: HTML, CSS e JavaScript puros, sem etapa de build e sem dependências para instalar.

## Rodar no seu computador

Os gráficos carregam os arquivos de `data/`, e o navegador bloqueia isso quando a página é aberta com duplo clique. Use um servidor local:

```bash
# dentro da pasta do projeto
python3 -m http.server 8000     # no Windows, se python3 não existir: python -m http.server 8000
```

Depois abra http://localhost:8000 no navegador. Para parar, volte ao terminal e aperte `Ctrl+C`.

## Como editar sem quebrar nada

### Créditos, datas e aviso de jogo responsável
Aparecem em todas as páginas e ficam em `assets/js/mapa-narrativo.js`, no bloco `const PROJETO = {`.

- **Equipe:** cada pessoa é uma linha em `equipe`. Quem escreveu leva `rep: 'rN'` (o crédito aparece na abertura da reportagem); quem fez design ou desenvolvimento leva `funcao`.
- **Datas:** `publicado_em` e `atualizado_em`.
- Troque só o texto entre aspas. Não apague aspas, vírgulas nem os colchetes `[ ]` e chaves `{ }` de fora.

### Título ou linha fina de uma reportagem
1. Em `assets/js/mapa-narrativo.js`, ache a reportagem (`id: "r2"`, por exemplo) e troque `titulo_provisorio` e `linha_fina`. Isso atualiza a home, o menu e a navegação.
2. Em `reportagens/r2.html`, troque o mesmo texto dentro de `<h1 class="titulo-rep">` e na linha logo abaixo.

### Texto de uma reportagem
Abra `reportagens/rN.html` e edite o que está entre `<p>` e `</p>`. Os comentários `<!-- ===== -->` marcam o início de cada bloco (achados, gráfico, citação, em números).

### Corrigir um dado
1. Abra o CSV em `data/` (o nome aparece no botão “Baixar dados” do gráfico).
2. Corrija o valor e a coluna `status` (de `CONFERIR` ou `SEM FONTE` para `OK` quando houver fonte).
3. Salve como CSV **separado por vírgula** e em **UTF-8**. O gráfico lê o arquivo novo sozinho.
4. **Não renomeie colunas:** os gráficos dependem do cabeçalho (a lista está em `ferramentas/conferir-dados.py`).
5. Se o título do gráfico afirma algo que mudou, reescreva o título no HTML.

### Selo “dado a confirmar”
Para marcar um gráfico como provisório, coloque `<p class="selo-dado selo-confirmar">…</p>` logo acima dele no HTML da reportagem; para tirar, apague essa linha.

### Cores e fontes
Edite `assets/tokens.json` e rode:

```bash
python3 ferramentas/gerar-tokens.py
```

Não edite `assets/css/tokens.css` direto: ele é sobrescrito pelo script.

## Conferir antes de publicar

```bash
python3 ferramentas/conferir-dados.py
```

O script verifica se:

- cada CSV abre com vírgula e em UTF-8 (com ou sem BOM);
- as colunas que os gráficos leem continuam lá;
- as fatias que deveriam somar 100 fecham;
- ainda há `[A PREENCHER]`, `[A CONFIRMAR]` ou `[NOMES DA EQUIPE]` nas páginas ou em `assets/js/mapa-narrativo.js`;
- algum rótulo da trajetória continua com `rotulo_confirmado: false`.

Ele termina com código 1 se encontrar problema, então dá para usá-lo antes de cada pull request.

## Fluxo de contribuição (Git)

A `main` é a versão publicada. Para mudar algo:

```bash
git checkout main && git pull                 # parte da versão mais recente
git checkout -b nome-da-sua-branch            # ex.: ajustes-r3-graficos
# … edite, teste localmente e rode conferir-dados.py …
git add <arquivos>
git commit -m "Descreve a mudança no imperativo"
git push -u origin nome-da-sua-branch
```

Depois abra um **pull request para a `main`** no GitHub, descrevendo o que mudou e em qual reportagem. Assim que o PR for aceito, o GitHub Pages atualiza o site sozinho.

## Publicação

O site é servido pelo **GitHub Pages** a partir da raiz (`/`) da branch `main` (o arquivo `.nojekyll` evita que o GitHub processe os arquivos com Jekyll). Depois de um merge, a nova versão costuma aparecer em 1 a 3 minutos.

Se for preciso publicar em outro lugar: na **Vercel**, entre com a conta do GitHub, clique em **Add New → Project**, escolha o repositório e clique em **Deploy** (nenhuma configuração extra é necessária). Lembre de atualizar `PROJETO.site` e o link no topo deste README.

## Orientação

Prof. Dr. Guilherme Ranoya Seixas Lins (Departamento de Design, CAC/UFPE), Prof. Dr. Nivan Roberto Ferreira Júnior (Centro de Informática, UFPE) e Prof. Dr. Rodrigo do Espírito Santo da Cunha (Departamento de Comunicação Social, CAC/UFPE), com apoio de Maria Carolina Santiago Dantas da Silva (mestranda do PPGDesign/UFPE).

## Licenças

- **Código:** MIT (arquivo `LICENSE`).
- **Textos e dados da equipe:** CC BY 4.0 (arquivo `LICENSE-CONTEUDO.md`).
- **Relatos do *Guia de cuidado para pessoas com problemas relacionados a jogos de apostas*** (Ministério da Saúde, 2026): CC BY-NC-SA 4.0, conforme a licença original.
- **Ícones:** Lucide (ISC). **Fontes:** Google Fonts (SIL Open Font License).
- As marcas BET X, BET Y e BET Z das ilustrações são fictícias.

---

> **Apostar pode causar dependência.** Se está difícil parar, procure o CAPS ou a UBS da sua cidade, ou os Jogadores Anônimos. Em sofrimento emocional, ligue **188** (CVV).
