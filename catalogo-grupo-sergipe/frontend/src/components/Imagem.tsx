// ============================================================
// components/Imagem.tsx — Imagem que não quebra se faltar o arquivo
// ============================================================

// BLOCO 1: Importação
// O useState permite ao componente "lembrar" se a imagem falhou.
import { useState } from 'react'

// BLOCO 2: Dados que o componente recebe
// src       = endereço da imagem (vem do arquivo config/imagens.ts)
// alt       = texto que descreve a imagem (leitores de tela e SEO)
// className = nome da classe CSS para estilizar (opcional)
type ImagemProps = {
  src: string
  alt: string
  className?: string
}

// BLOCO 3: Componente
function Imagem({ src, alt, className }: ImagemProps) {
  // Guarda se a imagem deu erro ao carregar (começa como "não")
  const [falhou, setFalhou] = useState(false)

  // Se o arquivo não existe, não desenha nada
  // (a moldura em volta continua aparecendo, só sem a foto).
  if (falhou) return null

  // Se tudo certo, mostra a imagem. Se der erro ao carregar,
  // o onError avisa o componente para esconder a imagem.
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFalhou(true)}
    />
  )
}

// BLOCO 4: Exportação
// Deixa o componente disponível para as outras partes do site.
export default Imagem