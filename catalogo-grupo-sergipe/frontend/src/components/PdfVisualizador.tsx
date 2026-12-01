import { useEffect, useRef, useState } from 'react'
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { carregarPaginaCache, salvarPaginaCache } from '../services/pdfPageCache'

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
  chaveCache: string
}

function PdfPagina({
  documento,
  numero,
  raiz,
  proporcao,
  chaveCache,
}: PdfPaginaProps) {
  const paginaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visivel, setVisivel] = useState(false)
  const [largura, setLargura] = useState(0)
  const [renderizada, setRenderizada] = useState(false)
  const [erro, setErro] = useState(false)
  const [imagemCache, setImagemCache] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!visivel) return

    let cancelada = false
    let enderecoImagem: string | null = null

    void carregarPaginaCache(chaveCache)
      .then((blob) => {
        if (!blob || cancelada) return
        enderecoImagem = URL.createObjectURL(blob)
        setImagemCache(enderecoImagem)
      })
      .catch((cacheError: unknown) => {
        console.warn('Não foi possível ler a página em cache.', cacheError)
      })

    return () => {
      cancelada = true
      if (enderecoImagem) URL.revokeObjectURL(enderecoImagem)
      setImagemCache(null)
    }
  }, [chaveCache, visivel])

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
        const limiteDensidade = window.innerWidth < 768 ? 1.5 : 2
        const escalaTela = Math.min(window.devicePixelRatio || 1, limiteDensidade)
        const viewport = pagina.getViewport({ scale: escala * escalaTela })

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        const tarefa = pagina.render({ canvas, viewport })
        cancelarRenderizacao = () => tarefa.cancel()
        await tarefa.promise
        if (!cancelada) {
          setRenderizada(true)
          canvas.toBlob(
            (blob) => {
              if (!blob || cancelada) return
              void salvarPaginaCache(chaveCache, blob).catch(
                (cacheError: unknown) => {
                  console.warn('Não foi possível salvar a página em cache.', cacheError)
                },
              )
            },
            'image/webp',
            0.88,
          )
        }
      } catch (renderError) {
        if (!cancelada) {
          console.error(`Falha ao renderizar a página ${numero}.`, renderError)
          setErro(true)
        }
      }
    }

    void renderizar()

    return () => {
      cancelada = true
      cancelarRenderizacao?.()
      canvas.width = 0
      canvas.height = 0
    }
  }, [chaveCache, documento, largura, numero, tentativa, visivel])

  return (
    <div
      ref={paginaRef}
      className="visualizador__pdf-pagina"
      style={!renderizada ? { aspectRatio: String(proporcao) } : undefined}
      aria-label={`Página ${numero}`}
    >
      {!renderizada && imagemCache && (
        <img
          className="visualizador__pdf-cache"
          src={imagemCache}
          alt={`Página ${numero} em cache`}
        />
      )}
      {!renderizada && (
        <div
          className="visualizador__pdf-status"
          role={erro ? 'alert' : 'status'}
          style={imagemCache ? { background: 'rgba(255, 255, 255, 0.55)' } : undefined}
        >
          {erro ? (
            <span>
              Não foi possível renderizar a página {numero}.
              <button
                type="button"
                className="visualizador__pdf-repetir"
                onClick={() => {
                  setErro(false)
                  setTentativa((valor) => valor + 1)
                }}
              >
                Tentar novamente
              </button>
            </span>
          ) : (
            <div className="visualizador__pdf-pagina-carregando">
              <progress
                className="visualizador__pdf-pagina-progresso"
                max={100}
                aria-label={`Carregando página ${numero}`}
              />
              <span>Carregando página {numero}...</span>
            </div>
          )}
        </div>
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
  const [documentoCarregado, setDocumentoCarregado] = useState<{
    url: string
    documento: PDFDocumentProxy
  } | null>(null)
  const [proporcao, setProporcao] = useState(0.707)
  const [urlComErro, setUrlComErro] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [progresso, setProgresso] = useState({
    url: '',
    carregado: 0,
    total: 0,
  })
  const [previaCache, setPreviaCache] = useState<{
    url: string
    imagem: string
  } | null>(null)
  const [raiz, setRaiz] = useState<HTMLDivElement | null>(null)
  const documento =
    documentoCarregado?.url === url ? documentoCarregado.documento : null
  const erro = urlComErro === url
  const imagemPrevia = previaCache?.url === url ? previaCache.imagem : null

  useEffect(() => {
    let cancelada = false
    let enderecoImagem: string | null = null
    const chaveCache = `${url}:pagina:1`

    void carregarPaginaCache(chaveCache)
      .then((blob) => {
        if (!blob || cancelada) return
        enderecoImagem = URL.createObjectURL(blob)
        setPreviaCache({ url, imagem: enderecoImagem })
      })
      .catch((cacheError: unknown) => {
        console.warn('Não foi possível ler a prévia em cache.', cacheError)
      })

    return () => {
      cancelada = true
      if (enderecoImagem) URL.revokeObjectURL(enderecoImagem)
    }
  }, [url])

  useEffect(() => {
    let cancelado = false
    const tarefa = getDocument({
      url,
      rangeChunkSize: 512 * 1024,
      disableStream: true,
      disableAutoFetch: true,
    })

    tarefa.onProgress = ({ loaded, total }) => {
      if (!cancelado) setProgresso({ url, carregado: loaded, total })
    }

    void tarefa.promise
      .then(async (pdf) => {
        const primeiraPagina = await pdf.getPage(1)
        if (cancelado) return

        const viewport = primeiraPagina.getViewport({ scale: 1 })
        setProporcao(viewport.width / viewport.height)
        setDocumentoCarregado({ url, documento: pdf })
      })
      .catch((erroCarregamento: unknown) => {
        if (!cancelado) {
          console.error('Não foi possível carregar o PDF.', erroCarregamento)
          setUrlComErro(url)
        }
      })

    return () => {
      cancelado = true
      void tarefa.destroy()
    }
  }, [tentativa, url])

  const porcentagem =
    progresso.url === url && progresso.total
      ? Math.min(
          100,
          Math.round((progresso.carregado / progresso.total) * 100),
        )
    : undefined

  return (
    <div
      ref={setRaiz}
      className="visualizador__pdf"
      aria-label={`Visualizador de ${nome}`}
      aria-busy={!documento && !erro}
    >
      {erro ? (
        <div className="visualizador__pdf-mensagem" role="alert">
          {imagemPrevia && (
            <img
              className="visualizador__pdf-cache-preview"
              src={imagemPrevia}
              alt="Primeira página salva para visualização rápida"
            />
          )}
          <p>
            {imagemPrevia
              ? 'Não foi possível carregar o PDF completo. A primeira página salva está disponível acima.'
              : 'Não foi possível carregar o PDF.'}
          </p>
          <button
            type="button"
            className="visualizador__pdf-repetir"
            onClick={() => {
              setUrlComErro(null)
              setProgresso({ url, carregado: 0, total: 0 })
              setTentativa((valor) => valor + 1)
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : !documento ? (
        <div className="visualizador__pdf-mensagem" role="status">
          {imagemPrevia && (
            <img
              className="visualizador__pdf-cache-preview"
              src={imagemPrevia}
              alt="Primeira página salva para visualização rápida"
            />
          )}
          <progress
            className="visualizador__pdf-progresso"
            max={100}
            value={porcentagem}
            aria-label="Progresso do carregamento do PDF"
          />
          <p>
            Aguarde, carregando o arquivo
            {porcentagem === undefined ? '...' : `: ${porcentagem}%`}
          </p>
        </div>
      ) : (
        <div className="visualizador__pdf-paginas">
          {Array.from({ length: documento.numPages }, (_, indice) => (
            <PdfPagina
              key={indice + 1}
              documento={documento}
              numero={indice + 1}
              raiz={raiz}
              proporcao={proporcao}
              chaveCache={`${url}:pagina:${indice + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default PdfVisualizador
