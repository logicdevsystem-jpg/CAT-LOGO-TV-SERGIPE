
import './VisualizadorArquivo.css'



function VisualizadorArquivo() {
  const parametros = new URLSearchParams(window.location.search)
  const arquivoId = parametros.get('arquivo') ?? ''
  const nome = parametros.get('nome') ?? 'Arquivo'
  const tipo = parametros.get('tipo')
  const endereco = `/api/arquivo?id=${encodeURIComponent(arquivoId)}`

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
          <div className="visualizador__pdf-nativo">
            <a
              className="visualizador__abrir"
              href={`/api/arquivo?id=${encodeURIComponent(arquivoId)}&modo=direto`}
              target="_blank"
              rel="noopener"
            >
              Abrir PDF
            </a>
            <iframe
              className="visualizador__arquivo"
              src={`/api/arquivo?id=${encodeURIComponent(arquivoId)}&modo=direto`}
              title={nome}
            />
          </div>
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
