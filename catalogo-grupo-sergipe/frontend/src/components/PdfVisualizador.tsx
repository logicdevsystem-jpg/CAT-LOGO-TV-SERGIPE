import { useEffect, useRef, useState } from 'react'
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

type PdfVisualizadorProps = {
  url: string
  nome: string
}

type PdfPaginaProps = {
  documento: PDFDocumentProxy
  numero: number
  raiz: HTMLDivElement | null
  proporcao: number
}

function PdfPagina({ documento, numero, raiz, proporcao }: PdfPaginaProps) {
  const paginaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visivel, setVisivel] = useState(false)
  const [largura, setLargura] = useState(0)
  const [renderizada, setRenderizada] = useState(false)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    const elemento = paginaRef.current
    if (!elemento) return

    if (!('IntersectionObserver' in window)) {
      const frame = requestAnimationFrame(() => setVisivel(true))
      return () => cancelAnimationFrame(frame)
    }

    const observador = new IntersectionObserver(
      ([entrada]) => {
        setVisivel(entrada.isIntersecting)
      },
      { root: raiz, rootMargin: '400px 0px' },
    )

    observador.observe(elemento)
    return () => observador.disconnect()
  }, [raiz])

  useEffect(() => {
    const elemento = paginaRef.current
    if (!visivel || !elemento) return

    const atualizarLargura = () => setLargura(elemento.clientWidth)
    const frame = requestAnimationFrame(atualizarLargura)

    const observador = new ResizeObserver(atualizarLargura)
    observador.observe(elemento)
    return () => {
      cancelAnimationFrame(frame)
      observador.disconnect()
    }
  }, [visivel])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!visivel || !largura || !canvas) return

    let cancelada = false
    let cancelarRenderizacao: (() => void) | undefined
    setRenderizada(false)
    setErro(false)

    async function renderizar() {
      try {
        const pagina = await documento.getPage(numero)
        if (cancelada) return

        const viewportOriginal = pagina.getViewport({ scale: 1 })
        const escala = largura / viewportOriginal.width
        const escalaTela = Math.min(window.devicePixelRatio || 1, 2)
        const viewport = pagina.getViewport({ scale: escala * escalaTela })

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        const tarefa = pagina.render({ canvas, viewport })
        cancelarRenderizacao = () => tarefa.cancel()
        await tarefa.promise
        if (!cancelada) setRenderizada(true)
      } catch {
        if (!cancelada) setErro(true)
      }
    }

    void renderizar()

    return () => {
      cancelada = true
      cancelarRenderizacao?.()
      canvas.width = 0
      canvas.height = 0
    }
  }, [documento, largura, numero, visivel])

  return (
    <div
      ref={paginaRef}
      className="visualizador__pdf-pagina"
      style={!renderizada ? { aspectRatio: String(proporcao) } : undefined}
      aria-label={`Página ${numero}`}
    >
      {!renderizada && (
        <span className="visualizador__pdf-status" role={erro ? 'alert' : 'status'}>
          {erro
            ? `Não foi possível renderizar a página ${numero}.`
            : visivel
              ? `Carregando página ${numero}...`
              : `Página ${numero}`}
        </span>
      )}
      <canvas
        ref={canvasRef}
        className="visualizador__pdf-canvas"
        aria-label={`Página ${numero} do documento`}
      />
    </div>
  )
}

function PdfVisualizador({ url, nome }: PdfVisualizadorProps) {
  const [documento, setDocumento] = useState<PDFDocumentProxy | null>(null)
  const [quantidadePaginas, setQuantidadePaginas] = useState(0)
  const [proporcao, setProporcao] = useState(0.707)
  const [erro, setErro] = useState(false)
  const [raiz, setRaiz] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    let cancelado = false
    const tarefa = getDocument({
      url,
      rangeChunkSize: 512 * 1024,
      disableStream: true,
      disableAutoFetch: true,
    })

    void tarefa.promise
      .then(async (pdf) => {
        const primeiraPagina = await pdf.getPage(1)
        if (cancelado) return

        const viewport = primeiraPagina.getViewport({ scale: 1 })
        setProporcao(viewport.width / viewport.height)
        setQuantidadePaginas(pdf.numPages)
        setDocumento(pdf)
      })
      .catch(() => {
        if (!cancelado) setErro(true)
      })

    return () => {
      cancelado = true
      void tarefa.destroy()
    }
  }, [url])

  return (
    <div
      ref={setRaiz}
      className="visualizador__pdf"
      aria-label={`Visualizador de ${nome}`}
      aria-busy={!documento && !erro}
    >
      {erro ? (
        <p className="visualizador__pdf-mensagem" role="alert">
          Não foi possível carregar o PDF. Tente recarregar a página.
        </p>
      ) : !documento ? (
        <p className="visualizador__pdf-mensagem" role="status">
          Carregando PDF...
        </p>
      ) : (
        <div className="visualizador__pdf-paginas">
          {Array.from({ length: quantidadePaginas }, (_, indice) => (
            <PdfPagina
              key={indice + 1}
              documento={documento}
              numero={indice + 1}
              raiz={raiz}
              proporcao={proporcao}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default PdfVisualizador
