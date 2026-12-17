// ============================================================
// components/CartaoMaterial.tsx — Cartão de um material do catálogo
// ============================================================
// Cartões locais abrem seu arquivo diretamente; os demais consultam o Drive.

// BLOCO 1: Importações
// useEffect/useState = permitem buscar dados e guardar o resultado
// Imagem            = nossa imagem que não quebra se faltar o arquivo
// buscarArquivos    = pede a lista de arquivos remotos ao backend
// Arquivo/Material  = moldes (tipos) dos dados
// CartaoMaterial.css = estilos do cartão (criamos no próximo passo)
import { useEffect, useState } from 'react'
import Imagem from './Imagem'
import { buscarArquivos } from '../services/arquivos'
import type { Arquivo } from '../services/arquivos'
import type { Material } from '../types/material'
import './CartaoMaterial.css'

// BLOCO 2: Dados que o cartão recebe
// material = título, descrição, imagem e nome da pasta deste cartão
type CartaoMaterialProps = {
  material: Material
}

// BLOCO 3: Situações possíveis da busca
// carregando = ainda esperando a resposta do backend
// pronto     = a lista chegou (pode ter arquivos ou estar vazia)
// erro       = não foi possível consultar o backend
type Situacao = 'carregando' | 'pronto' | 'erro'

// BLOCO 4: Componente CartaoMaterial
function CartaoMaterial({ material }: CartaoMaterialProps) {
  // 4.1: Memória do cartão: a lista de arquivos e a situação da busca
  const [arquivos, setArquivos] = useState<Arquivo[]>([])
  const [situacao, setSituacao] = useState<Situacao>(
    material.id === 'book-2027' ? 'pronto' : 'carregando',
  )

  // 4.2: Busca apenas os arquivos que continuam armazenados no Drive
  useEffect(() => {
    if (material.id === 'book-2027') return

    let cancelado = false

    const atualizar = async () => {
      try {
        const lista = await buscarArquivos(material.id)
        if (cancelado) return
        setArquivos(lista)
        setSituacao('pronto')
      } catch {
        if (cancelado) return
        setSituacao('erro')
      }
    }

    void atualizar()
    const intervalo = window.setInterval(() => void atualizar(), 30_000)

    const atualizarQuandoVisivel = () => {
      if (document.visibilityState === 'visible') void atualizar()
    }
    window.addEventListener('focus', atualizarQuandoVisivel)
    document.addEventListener('visibilitychange', atualizarQuandoVisivel)

    return () => {
      cancelado = true
      window.clearInterval(intervalo)
      window.removeEventListener('focus', atualizarQuandoVisivel)
      document.removeEventListener('visibilitychange', atualizarQuandoVisivel)
    }
  }, [material.id])

  // 4.3: Decisões com base no que chegou
  // A pasta tem conteúdo quando a busca terminou e há pelo menos 1 arquivo
  const temConteudo =
    material.id === 'book-2027' ||
    (situacao === 'pronto' && arquivos.length > 0)

  const linkDoArquivo = (arquivo: Arquivo) =>
    `?arquivo=${encodeURIComponent(arquivo.id)}&nome=${encodeURIComponent(arquivo.nome)}&tipo=${encodeURIComponent(arquivo.tipo)}`

  const linkDoArquivoLocal = (arquivo: { nome: string; url: string }) => {
    const parametros = new URLSearchParams({
      url: arquivo.url,
      nome: arquivo.nome,
      tipo: 'pdf',
    })
    return `?${parametros.toString()}`
  }

  const textoDoArquivo = (arquivo: Arquivo) =>
    arquivo.tipo === 'pdf'
      ? 'Visualizar'
      : arquivo.tipo === 'video'
        ? 'Assistir'
        : arquivo.tipo === 'imagem'
          ? 'Visualizar'
          : 'Abrir'

  // 4.4: O que aparece na tela
  return (
    <article className="cartao">
      {/* Imagem de capa do cartão */}
      <div className="cartao__capa">
        <Imagem
          src={material.imagem}
          alt={material.titulo}
          className="cartao__imagem"
        />
      </div>

      {/* Título e descrição */}
      <h3 className="cartao__titulo">{material.titulo}</h3>
      <p className="cartao__descricao">{material.descricao}</p>

      {/* Área dos botões e avisos */}
      <div className="cartao__acoes">
        {/* Avisos: carregando, erro ou pasta vazia */}
        {situacao === 'carregando' && (
          <span className="cartao__aviso">Carregando...</span>
        )}
        {situacao === 'erro' && (
          <span className="cartao__aviso">Indisponível no momento</span>
        )}
        {situacao === 'pronto' && !temConteudo && (
          <span className="cartao__aviso">Em breve</span>
        )}

        {/* Botões: aparecem só quando a pasta tem arquivos */}
        {material.id === 'book-2027' && (
          <a
            href={linkDoArquivoLocal(material.arquivoLocal)}
            className="cartao__botao cartao__botao--principal"
          >
            Visualizar
          </a>
        )}
        {material.id !== 'book-2027' && temConteudo && (
          arquivos.map((arquivo, indice) => (
            <a
              key={arquivo.id}
              href={linkDoArquivo(arquivo)}
              className={`cartao__botao ${indice === 0 ? 'cartao__botao--principal' : ''}`}
            >
              {textoDoArquivo(arquivo)}
            </a>
          ))
        )}
      </div>
    </article>
  )
}

// BLOCO 5: Exportação
export default CartaoMaterial