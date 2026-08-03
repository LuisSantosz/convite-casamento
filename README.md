# Convite de casamento — Weverton & Sabrina

Landing page responsiva no estilo **Votos ao Anoitecer**, com Azul Serenity nos destaques.

## Dados já configurados

- Noivos: Weverton e Sabrina
- Data: 06 de junho de 2027
- Cerimônia: 16h30
- Local: Chácara Company Brother
- Endereço: Estrada Maria Cristina, 653
- Prazo sugerido para confirmação: 06 de maio de 2027

## Como abrir no VS Code

1. Descompacte o arquivo ZIP.
2. Abra a pasta `convite-weverton-sabrina` no VS Code.
3. Instale a extensão **Live Server**, caso ainda não tenha.
4. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Não é necessário instalar Node.js ou executar comandos no terminal.

## Como trocar as fotos

Substitua os três arquivos da pasta `assets/images` mantendo estes nomes:

- `hero-anoitecer.webp`
- `galeria-jardim.webp`
- `galeria-mesa.webp`

Você também pode usar JPG ou PNG. Nesse caso, altere o nome do arquivo no `index.html` e no `style.css`.

## Como adicionar a música do casal

1. Coloque o arquivo MP3 na pasta `assets/audio` com o nome `nossa-musica.mp3`.
2. Abra `script.js`.
3. Altere a primeira configuração para:

```js
const MUSIC_FILE = "assets/audio/nossa-musica.mp3";
```

Enquanto nenhuma música for configurada, o convite usa uma melodia ambiente gerada pelo navegador.

## Como receber as confirmações em uma Planilha Google

Sem configuração, o formulário salva apenas no navegador usado no teste. Para reunir as respostas de todos os convidados gratuitamente:

1. Crie uma Planilha Google vazia.
2. Acesse **Extensões > Apps Script**.
3. Apague o conteúdo exibido e cole o código do arquivo `google-apps-script.gs`.
4. Clique em **Implantar > Nova implantação**.
5. Escolha **Aplicativo da Web**.
6. Em **Executar como**, escolha sua conta.
7. Em **Quem pode acessar**, escolha **Qualquer pessoa**.
8. Autorize e copie a URL terminada em `/exec`.
9. No arquivo `script.js`, cole a URL:

```js
const RSVP_ENDPOINT = "COLE_A_URL_DO_APPS_SCRIPT_AQUI";
```

As respostas aparecerão automaticamente na aba `Confirmações` da planilha.

## Publicação

A pasta pode ser publicada diretamente no Vercel, Firebase Hosting, Netlify ou GitHub Pages. O arquivo inicial é `index.html`.

## Arquivos principais

- `index.html`: textos e estrutura da página
- `style.css`: cores, layout e responsividade
- `script.js`: contador, carrossel, música e formulário
- `google-apps-script.gs`: integração opcional com Planilhas Google
- `assets/images`: fotos do convite
- `assets/audio`: música do casal
