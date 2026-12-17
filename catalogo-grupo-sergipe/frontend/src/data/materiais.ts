// ============================================================
// data/materiais.ts — Lista dos materiais do catálogo
// ============================================================

// BLOCO 1: Importação do molde
// Traz o tipo "Material" que criamos. Usamos "import type" porque
// ele só serve para o TypeScript conferir os dados, não existe
// no site final.
import type { Material } from '../types/material'
import {imagens} from '../config/imagens'


// BLOCO 2: Lista dos materiais
// Cada item vira um cartão na seção "Nosso Catálogo".
// O TypeScript confere se todos os campos do molde estão preenchidos.
export const materiais: Material[] = [
  // CARTÃO 1: 55 anos da TV Sergipe
  {
    id: '55-anos',
    titulo: '55 anos da TV Sergipe',
    descricao:
      'Conheça a trajetória, a história e os materiais especiais dos 55 anos da TV Sergipe.',
    imagem: imagens.card55anos,
  },

  // CARTÃO 2: Book de Projetos 2027
  // O PDF fica em public/ebooks e é servido diretamente pelo site.
  {
    id: 'book-2027',
    titulo: 'Book de Projetos 2027',
    descricao:
      'Conheça as oportunidades comerciais, projetos e propostas para 2027.',
    imagem: imagens.cardBook,
    arquivoLocal: {
      nome: 'BOOK 2027 - GRUPO SERGIPE',
      url: '/ebooks/BOOK%202027%20-%20GRUPO%20SERGIPE.pdf',
    },
  },

  // CARTÃO 3: Vídeos dos Projetos 2027
  // Pasta ainda vazia, por isso fica como "Em breve".
  {
    id: 'videos-2027',
    titulo: 'Vídeos dos Projetos 2027',
    descricao: 'Assista às apresentações audiovisuais dos nossos projetos.',
    imagem: imagens.cardVideo,
   
  },
]