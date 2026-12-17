// ============================================================
// App.tsx — Componente principal: monta a página inteira
// ============================================================

// BLOCO 1: Importações
// Hero     = topo da página (logo, título, foto)
// Catalogo = seção "Nosso Catálogo" com os 3 cartões
import Hero from './components/Hero'
import Catalogo from './Catalogo'
import VisualizadorArquivo from './components/VisualizadorArquivo'

// BLOCO 2: Componente App
// A página é montada de cima para baixo, na ordem em que aparece.
function App() {
  const parametros = new URLSearchParams(window.location.search)
  const arquivoId = parametros.get('arquivo')
  const arquivoLocal = parametros.get('url')

  if (arquivoId || arquivoLocal) {
    return <VisualizadorArquivo />
  }

  return (
    <main>
      {/* Topo da página */}
      <Hero />

      <a
        className="voltar-inicio"
        href="#home"
        aria-label="Voltar ao início"
        title="Voltar ao início"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
      </a>

      {/* Catálogo com os 3 materiais */}
      <Catalogo />
    </main>
  )
}

// BLOCO 3: Exportação
export default App