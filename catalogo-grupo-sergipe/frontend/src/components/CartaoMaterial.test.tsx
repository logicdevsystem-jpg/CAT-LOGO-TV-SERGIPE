import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CartaoMaterial from './CartaoMaterial'
import { buscarArquivos } from '../services/arquivos'
import type { Material } from '../types/material'

vi.mock('../services/arquivos', () => ({
  buscarArquivos: vi.fn(),
}))

const material: Material = {
  id: 'book-2027',
  titulo: 'Book de Projetos',
  descricao: 'Materiais comerciais',
  imagem: '/book.jpg',
}

describe('CartaoMaterial', () => {
  beforeEach(() => {
    vi.mocked(buscarArquivos).mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('exibe o aviso em breve quando a pasta esta vazia', async () => {
    vi.mocked(buscarArquivos).mockResolvedValue([])

    render(<CartaoMaterial material={material} />)

    expect(await screen.findByText('Em breve')).toBeInTheDocument()
  })

  it('exibe um botao para cada arquivo da pasta', async () => {
    vi.mocked(buscarArquivos).mockResolvedValue([
      {
        id: 'pdf-1',
        nome: 'Book 2027',
        tipo: 'pdf',
        atualizadoEm: null,
        tamanhoBytes: null,
        visualizar: '',
        baixar: '',
        miniatura: '',
      },
      {
        id: 'pdf-2',
        nome: 'Book 2028',
        tipo: 'pdf',
        atualizadoEm: null,
        tamanhoBytes: null,
        visualizar: '',
        baixar: '',
        miniatura: '',
      },
    ])

    render(<CartaoMaterial material={material} />)

    expect(await screen.findAllByText('Visualizar')).toHaveLength(2)
  })

  it('exibe indisponivel quando a consulta falha', async () => {
    vi.mocked(buscarArquivos).mockRejectedValue(new Error('falha'))

    render(<CartaoMaterial material={material} />)

    expect(
      await screen.findByText('Indisponível no momento'),
    ).toBeInTheDocument()
  })
})
