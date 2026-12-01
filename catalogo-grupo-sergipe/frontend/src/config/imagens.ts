// ============================================================
// config/imagens.ts — Endereço de todas as imagens do site
// ============================================================
// COMO TROCAR UMA IMAGEM:
//   Opção 1 (mais fácil): substitua o arquivo dentro de
//   "public/imagens" mantendo o MESMO nome.
//   Opção 2: se o nome ou o formato mudar (ex.: .jpg para .webp),
//   altere o nome correspondente aqui embaixo.

// BLOCO 1: Pasta das imagens
// Tudo que está dentro de "public" é acessado a partir da raiz
// do site. Por isso o caminho começa com "/imagens".
const PASTA = '/imagens'
import tvSergipe from '../../imagens/tv-sergipe.jpg'
import logoSergipe from '../../imagens/logo-sem-fundo.png'
import logoFm from '../../imagens/logo-fm.png'
import logoG1 from '../../imagens/Logo-G1.png'
import logoGe from '../../imagens/logo-Ge.png'
import logoGlobo from '../../imagens/logo-globo.png'
import card55anos from '../../imagens/55-Anos-transparente.png'
import cardBook from '../../imagens/Book-Projetos-trasnparente.png'
import cardVideo from '../../imagens/Vídeos-Projetos-trasparente.png'

// BLOCO 2: Lista das imagens
// Cada linha diz: "este lugar do site usa este arquivo".
export const imagens = {
  // Logo do Grupo Sergipe (aparece no topo e no rodapé)
  logo: logoSergipe,

  // Foto principal do topo (a imagem real com a torre)
  imagemPrincipal: tvSergipe,

  // Marcas das emissoras que aparecem ao redor da foto principal
  emissoras: [
    { src: logoFm, alt: 'FM' },
    { src: logoG1, alt: 'G1' },
    { src: logoGe, alt: 'GE' },
    { src: logoGlobo, alt: 'Globo' },
  ],

  // Esferas decorativas espalhadas pelo fundo
  esfera: `${PASTA}/esfera.png`,

  // Imagem de cada cartão da seção "Nosso Catálogo"
  card55anos,
  cardBook,
  cardVideo,
}