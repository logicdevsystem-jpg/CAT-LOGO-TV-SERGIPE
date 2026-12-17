import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import VisualizadorArquivo from './VisualizadorArquivo'

vi.mock('./PdfVisualizador', () => ({
  default: ({ url, nome }: { url: string; nome: string }) => (
    <div data-testid="pdf-visualizador" data-url={url} data-nome={nome} />
  ),
}))

describe('VisualizadorArquivo', () => {
  beforeEach(() => {
    window.history.replaceState(
      {},
      '',
      '/?url=%2Febooks%2FBOOK%25202027.pdf&nome=BOOK%202027%20-%20GRUPO%20SERGIPE&tipo=pdf',
    )
  })

  afterEach(() => {
    cleanup()
    window.history.replaceState({}, '', '/')
  })

  it('exibe o nome, o visualizador local e a opcao de baixar o PDF', async () => {
    render(<VisualizadorArquivo />)

    expect(
      screen.getByRole('heading', { name: 'BOOK 2027 - GRUPO SERGIPE' }),
    ).toBeInTheDocument()

    const baixar = screen.getByRole('link', { name: 'Baixar PDF' })
    expect(baixar).toHaveAttribute('href', '/ebooks/BOOK%202027.pdf')
    expect(baixar).toHaveAttribute('download', 'BOOK 2027 - GRUPO SERGIPE.pdf')

    const visualizador = await screen.findByTestId('pdf-visualizador')
    expect(visualizador).toHaveAttribute('data-url', '/ebooks/BOOK%202027.pdf')
    expect(visualizador).toHaveAttribute(
      'data-nome',
      'BOOK 2027 - GRUPO SERGIPE',
    )
  })

  it('rejeita enderecos locais fora da pasta de ebooks', () => {
    window.history.replaceState(
      {},
      '',
      '/?url=https%3A%2F%2Fexample.com%2Fbook.pdf&nome=Book&tipo=pdf',
    )

    render(<VisualizadorArquivo />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Endereço do arquivo inválido.',
    )
    expect(screen.queryByRole('link', { name: 'Baixar PDF' })).not.toBeInTheDocument()
  })
})
