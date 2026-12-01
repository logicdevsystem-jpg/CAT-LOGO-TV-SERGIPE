// ============================================================
// components/Catalogo.tsx — Seção "Nosso Catálogo"
// ============================================================
// Mostra o título da seção e um cartão para cada material
// (55 anos, Book de Projetos 2027, Vídeos dos Projetos 2027).

// BLOCO 1: Importações
// CartaoMaterial = o cartão que criamos (reaproveitado 3 vezes)
// materiais      = lista dos 3 materiais (data/materiais.ts)
// Catalogo.css   = estilos desta seção (criamos logo a seguir)
import CartaoMaterial from './components/CartaoMaterial'
import { materiais } from './data/materiais'
import './Catalogo.css'

// BLOCO 2: Componente Catalogo
function Catalogo() {
  return (
    // O id "catalogo" é o destino do botão "Deslize e descubra"
    // que está no topo da página (Hero).
    <section id="catalogo" className="catalogo">
      <div className="container">
        {/* BLOCO 2.1: Cabeçalho da seção */}
        <header className="catalogo__cabecalho">
          <h2 className="catalogo__titulo">
            Nosso <span className="catalogo__destaque">Catálogo</span>
          </h2>
          <p className="catalogo__descricao">
            Acesse nossos principais materiais e fique por dentro dos nossos
            projetos.
          </p>
        </header>

        {/* BLOCO 2.2: Grade com os cartões.
            O map cria um cartão para cada item da lista de materiais. */}
        <div className="catalogo__grade">
          {materiais.map((material) => (
            <CartaoMaterial key={material.id} material={material} />
          ))}
        </div>

        {/* BLOCO 2.3: Informação abaixo dos cartões */}
        <footer className="catalogo__fechamento">
          <div className="catalogo__linha" aria-hidden="true" />
          <p className="catalogo__slogan">Cada vez mais juntos | Rede Globo</p>
          <p className="catalogo__auditoria">
            Auditoria Reservada TV Sergipe: analisando o presente em sigilo para
            construir o futuro da nossa comunicação com excelência
          </p>
          <p className="catalogo__auditoria">
            Auditoria Reservada TV Sergipe: compromisso absoluto com a ética, a
            precisão e o sigilo estratégico.
          </p>
        </footer>
      </div>
    </section>
  )
}

// BLOCO 3: Exportação
export default Catalogo