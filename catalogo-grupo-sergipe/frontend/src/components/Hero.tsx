// ============================================================
// components/Hero.tsx — Topo da página (logo, título e foto)
// ============================================================

// BLOCO 1: Importações
// Imagem     = nosso componente que não quebra se faltar o arquivo
// imagens    = lista central com o endereço de cada imagem
// Hero.css   = estilos desta parte (criamos no próximo passo)
import Imagem from './Imagem'
import { imagens } from '../config/imagens'
import './Hero.css'

// BLOCO 2: Componente Hero
function Hero() {
  return (
    <header id="home" className="hero">
      <div className="container hero__conteudo">
        {/* BLOCO 2.2: Logo do Grupo Sergipe */}
        <Imagem
          src={imagens.logo}
          alt="Grupo Sergipe"
          className="hero__marca"
        />

        {/* BLOCO 2.3: Grade com duas colunas: texto e foto */}
        <div className="hero__grade">
          {/* Coluna do texto */}
          <div className="hero__texto">
            {/* Título grande. A palavra "projetos." recebe a cor de destaque */}
            <h1 className="hero__titulo">
              Conheça
              <br />
              nossos
              <br />
              <span className="hero__destaque">projetos.</span>
            </h1>

            {/* Texto de apoio abaixo do título */}
            <p className="hero__descricao">
              Explore os materiais comerciais e as oportunidades do Grupo
              Sergipe em um só lugar.
            </p>

            {/* Botão que rola a página até a seção do catálogo
                (a seção terá o id "catalogo") */}
            <a href="#catalogo" className="hero__botao">
              <span>Deslize e descubra nosso catálogo</span>
              <span className="hero__seta">↓</span>
            </a>
          </div>

          {/* Coluna da foto: a moldura redonda fica sempre visível;
              a imagem real (torre) entra dentro dela */}
          <div className="hero__visual">
            <div className="hero__foto">
              <Imagem
                src={imagens.imagemPrincipal}
                alt="Sede do Grupo Sergipe com a torre de transmissão"
                className="hero__imagem"
              />
            </div>
            <div
              className="hero__emissoras"
              aria-label="Emissoras do Grupo Sergipe"
            >
              {imagens.emissoras.map((emissora, index) => (
                <Imagem
                  key={emissora.alt}
                  src={emissora.src}
                  alt={emissora.alt}
                  className={`hero__emissora hero__emissora--${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

// BLOCO 3: Exportação
export default Hero