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
  arquivoLocal: {
    nome: 'BOOK 2027 - GRUPO SERGIPE',
    url: '/ebooks/BOOK%202027%20-%20GRUPO%20SERGIPE.pdf',
  },
}

const materialRemoto: Material = {
  id: '55-anos',
  titulo: '55 anos da TV Sergipe',
  descricao: 'Materiais especiais',
  imagem: '/55-anos.jpg',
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

    render(<CartaoMaterial material={materialRemoto} />)

    expect(await screen.findByText('Em breve')).toBeInTheDocument()
  })

  it('abre o visualizador interno do ebook sem consultar a API do Drive', () => {
    render(<CartaoMaterial material={material} />)

    const linkVisualizar = screen.getByRole('link', { name: 'Visualizar' })
    const destino = new URL(linkVisualizar.getAttribute('href')!, window.location.origin)

    expect(destino.searchParams.get('url')).toBe(material.arquivoLocal.url)
    expect(destino.searchParams.get('nome')).toBe(material.arquivoLocal.nome)
    expect(destino.searchParams.get('tipo')).toBe('pdf')
    expect(buscarArquivos).not.toHaveBeenCalled()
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

    render(<CartaoMaterial material={materialRemoto} />)

    expect(await screen.findAllByText('Visualizar')).toHaveLength(2)
  })

  it('exibe indisponivel quando a consulta falha', async () => {
    vi.mocked(buscarArquivos).mockRejectedValue(new Error('falha'))

    render(<CartaoMaterial material={materialRemoto} />)

    expect(
      await screen.findByText('Indisponível no momento'),
    ).toBeInTheDocument()
  })
})
