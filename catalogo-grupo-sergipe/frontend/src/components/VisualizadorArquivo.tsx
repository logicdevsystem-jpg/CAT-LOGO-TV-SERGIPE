
import { lazy, Suspense } from 'react'
import './VisualizadorArquivo.css'

const PdfVisualizador = lazy(() => import('./PdfVisualizador'))

function VisualizadorArquivo() {
  const parametros = new URLSearchParams(window.location.search)
  const arquivoId = parametros.get('arquivo') ?? ''
  const nome = parametros.get('nome') ?? 'Arquivo'
  const tipo = parametros.get('tipo')
  const urlLocalInformada = parametros.get('url')
  const enderecoLocal =
    urlLocalInformada?.startsWith('/ebooks/') ? urlLocalInformada : null
  const endereco = urlLocalInformada
    ? enderecoLocal ?? ''
    : `/api/arquivo?id=${encodeURIComponent(arquivoId)}&tipo=${encodeURIComponent(tipo ?? '')}`
  const podeBaixar = Boolean(enderecoLocal || arquivoId)
  const nomeDoDownload =
    tipo === 'pdf' && !/\.pdf$/i.test(nome) ? `${nome}.pdf` : nome

  return (
    <main className="visualizador">
      <header className="visualizador__cabecalho">
        <button
          type="button"
          className="visualizador__voltar"
          onClick={() => window.history.back()}
        >
          ← Voltar
        </button>
        <h1 className="visualizador__titulo">{nome}</h1>
        {podeBaixar && (
          <a
            className="visualizador__baixar"
            href={endereco}
            download={nomeDoDownload}
            aria-label={tipo === 'pdf' ? 'Baixar PDF' : 'Baixar arquivo'}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 19h14" />
            </svg>
            {tipo === 'pdf' ? 'Baixar PDF' : 'Baixar arquivo'}
          </a>
        )}
      </header>

      {urlLocalInformada && !enderecoLocal ? (
        <p className="visualizador__pdf-mensagem" role="alert">
          Endereço do arquivo inválido.
        </p>
      ) : tipo === 'video' ? (
        <video className="visualizador__arquivo" src={endereco} controls />
      ) : tipo === 'imagem' ? (
        <div className="visualizador__imagem-container">
          <img className="visualizador__imagem" src={endereco} alt={nome} />
        </div>
      ) : tipo === 'pdf' ? (
        endereco ? (
          <Suspense
            fallback={
              <p className="visualizador__pdf-mensagem" role="status">
                Preparando visualizador...
              </p>
            }
          >
            <PdfVisualizador url={endereco} nome={nome} />
          </Suspense>
        ) : (
          <p className="visualizador__pdf-mensagem" role="alert">
            Arquivo não informado.
          </p>
        )
      ) : (
        <iframe
          className="visualizador__arquivo"
          src={`${endereco}#toolbar=0&navpanes=0&scrollbar=0`}
          title={nome}
        />
      )}
    </main>
  )
}

export default VisualizadorArquivo
