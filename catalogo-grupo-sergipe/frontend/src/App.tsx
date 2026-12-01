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

  if (arquivoId) {
    return <VisualizadorArquivo />
  }

  return (
    <main>
      {/* Topo da página */}
      <Hero />

      {/* Catálogo com os 3 materiais */}
      <Catalogo />
    </main>
  )
}

// BLOCO 3: Exportação
export default App