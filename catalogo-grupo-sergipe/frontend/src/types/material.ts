// ============================================================
// types/material.ts — Molde (tipo) de um material do catálogo
// ============================================================

import type { NomeDaPasta } from '../services/arquivos'

type MaterialBase = {
  titulo: string
  descricao: string
  imagem: string
}

export type Material =
  | (MaterialBase & {
      id: 'book-2027'
      arquivoLocal: { nome: string; url: string }
    })
  | (MaterialBase & {
      id: NomeDaPasta
      arquivoLocal?: never
    })