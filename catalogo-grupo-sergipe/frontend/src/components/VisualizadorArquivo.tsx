
import { lazy, Suspense } from 'react'
import './VisualizadorArquivo.css'

const PdfVisualizador = lazy(() => import('./PdfVisualizador'))

function VisualizadorArquivo() {
  const parametros = new URLSearchParams(window.location.search)
  const arquivoId = parametros.get('arquivo') ?? ''
  const nome = parametros.get('nome') ?? 'Arquivo'
  const tipo = parametros.get('tipo')
  const endereco = `/api/arquivo?id=${encodeURIComponent(arquivoId)}&tipo=${encodeURIComponent(tipo ?? '')}`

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
      </header>

      {tipo === 'video' ? (
        <video className="visualizador__arquivo" src={endereco} controls />
      ) : tipo === 'imagem' ? (
        <div className="visualizador__imagem-container">
          <img className="visualizador__imagem" src={endereco} alt={nome} />
        </div>
      ) : tipo === 'pdf' ? (
        arquivoId ? (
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
