import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const pdfjs = vi.hoisted(() => ({
  getDocument: vi.fn(),
  GlobalWorkerOptions: { workerSrc: '' },
}))

vi.mock('pdfjs-dist', () => pdfjs)
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: 'worker.js',
}))

import PdfVisualizador from './PdfVisualizador'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

describe('PdfVisualizador', () => {
  it('mostra o progresso e a instrução enquanto carrega o documento', async () => {
    let informarProgresso:
      | ((progresso: { loaded: number; total: number }) => void)
      | undefined
    const tarefa = {
      promise: new Promise(() => {}),
      destroy: vi.fn(),
      onProgress: undefined as typeof informarProgresso,
    }
    pdfjs.getDocument.mockReturnValue(tarefa)

    render(<PdfVisualizador url="/api/arquivo?id=pdf-1" nome="Catálogo" />)

    await act(async () => {
      informarProgresso = tarefa.onProgress
      informarProgresso?.({ loaded: 25, total: 100 })
    })

    expect(screen.getByRole('progressbar')).toHaveValue(25)
    expect(screen.getByText('Aguarde, carregando o arquivo: 25%')).toBeInTheDocument()
  })

  it('mostra uma barra indeterminada para cada página em renderização', async () => {
    const pagina = {
      getViewport: ({ scale }: { scale: number }) => ({
        width: 600 * scale,
        height: 800 * scale,
      }),
      render: vi.fn(() => ({
        promise: new Promise(() => {}),
        cancel: vi.fn(),
      })),
    }
    const documento = {
      numPages: 2,
      getPage: vi.fn().mockResolvedValue(pagina),
    }
    const tarefa = {
      promise: Promise.resolve(documento),
      destroy: vi.fn(),
      onProgress: undefined,
    }
    pdfjs.getDocument.mockReturnValue(tarefa)
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )

    render(<PdfVisualizador url="/api/arquivo?id=pdf-1" nome="Catálogo" />)

    const barraPagina1 = await screen.findByRole('progressbar', {
      name: 'Carregando página 1',
    })
    const barraPagina2 = await screen.findByRole('progressbar', {
      name: 'Carregando página 2',
    })
    expect(barraPagina1).not.toHaveAttribute('value')
    expect(barraPagina2).not.toHaveAttribute('value')
  })

  it('permite tentar carregar o documento novamente após uma falha', async () => {
    const tarefa = {
      promise: Promise.reject(new Error('offline')),
      destroy: vi.fn(),
      onProgress: undefined as
        | ((progresso: { loaded: number; total: number }) => void)
        | undefined,
    }
    pdfjs.getDocument.mockReturnValue(tarefa)
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(<PdfVisualizador url="/api/arquivo?id=pdf-1" nome="Catálogo" />)

    expect(await screen.findByText('Não foi possível carregar o PDF.')).toBeInTheDocument()
    await act(async () => {
      screen.getByRole('button', { name: 'Tentar novamente' }).click()
    })

    expect(pdfjs.getDocument).toHaveBeenCalledTimes(2)
    error.mockRestore()
  })
})
