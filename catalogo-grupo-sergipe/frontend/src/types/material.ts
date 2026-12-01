// ============================================================
// types/material.ts — Molde (tipo) de um material do catálogo
// ============================================================

// BLOCO 1: Importação
// Traz os nomes de pasta aceitos pelo backend.
import type { NomeDaPasta } from '../services/arquivos'

// BLOCO 2: Definição do tipo "Material"
// Cada cartão do catálogo (55 anos, Book 2027, Vídeos 2027)
// é um objeto com estes campos.
export type Material = {
  // Nome da pasta no backend. Também vira o endereço da página
  // do material. Exemplo: "book-2027" abre /book-2027
  id: NomeDaPasta

  // Título que aparece no cartão. Exemplo: "Book de Projetos 2027"
  titulo: string

  // Texto curto que explica o conteúdo do cartão
  descricao: string

  // Endereço da imagem que ilustra o cartão (vem de config/imagens.ts)
  imagem: string
}