// ============================================================
// api/arquivos.ts — Backend: lista os arquivos de uma pasta do Drive
// ============================================================
// O site pede, por exemplo:  /api/arquivos?pasta=book-2027
// e esta função responde com a lista de PDFs/vídeos da pasta,
// já com os endereços para visualizar e baixar cada um.

// BLOCO 1: Importação dos tipos
// Só servem para o TypeScript entender o que é o pedido (req)
// e a resposta (res). Não existem no código final.
import type { VercelRequest, VercelResponse } from '@vercel/node'

// BLOCO 2: Pastas permitidas
// O site pede pelo NOME (esquerda) e aqui traduzimos para o código
// da pasta no Drive (direita). Só estas 3 pastas podem ser lidas,
// assim ninguém usa este backend para espiar outras pastas.
const PASTAS: Record<string, string> = {
  '55-anos': '1QQAMUiao9c3BF0RR3AIWTrJno9Fs9Ya-',
  'book-2027': '1zi6Ntvi8weI57lLN98UXyRjWZJRQAB1e',
  'videos-2027': '1v97LRYlzz8-8KJwt-HmUUSLpC0VneltO',
}

// BLOCO 3: Tipos de arquivo que o site conhece
type TipoArquivo = 'pdf' | 'video' | 'imagem' | 'outro'

// Converte o "mimeType" do Google (ex.: "application/pdf")
// em um tipo simples que o frontend entende.
function descobrirTipo(mimeType: string): TipoArquivo {
  if (mimeType === 'application/pdf') return 'pdf'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.startsWith('image/')) return 'imagem'
  return 'outro'
}

// BLOCO 4: Formato de um arquivo como o Google devolve
type ArquivoDrive = {
  id: string
  name: string
  mimeType: string
  modifiedTime?: string
  size?: string
}

// BLOCO 5: A função principal
// A Vercel chama esta função a cada pedido ao endereço /api/arquivos
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  // 5.1: Lê a chave secreta guardada no .env.local
  const chave = process.env.GOOGLE_DRIVE_API_KEY
  if (!chave) {
    res.status(500).json({ erro: 'Chave da API do Drive não configurada.' })
    return
  }

  // 5.2: Descobre qual pasta o site pediu e confere se é permitida
  const pasta = String(req.query.pasta ?? '')
  const idDaPasta = PASTAS[pasta]
  if (!idDaPasta) {
    res.status(404).json({ erro: 'Pasta não encontrada.' })
    return
  }

  try {
    const todosArquivos: ArquivoDrive[] = []
    let pageToken: string | undefined

    do {
      const parametros = new URLSearchParams({
        q: `'${idDaPasta}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
        fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,size)',
        orderBy: 'name',
        pageSize: '100',
        key: chave,
      })
      if (pageToken) parametros.set('pageToken', pageToken)

      const resposta = await fetch(
        `https://www.googleapis.com/drive/v3/files?${parametros}`,
      )

      if (!resposta.ok) {
        res.status(502).json({ erro: 'Não foi possível ler a pasta do Drive.' })
        return
      }

      const dados = (await resposta.json()) as {
        files?: ArquivoDrive[]
        nextPageToken?: string
      }
      todosArquivos.push(...(dados.files ?? []))
      pageToken = dados.nextPageToken
    } while (pageToken)

    const arquivos = todosArquivos.map((arquivo) => ({
      id: arquivo.id,
      // Nome sem a extensão (ex.: "Book 2027.pdf" vira "Book 2027")
      nome: arquivo.name.replace(/\.[^/.]+$/, ''),
      tipo: descobrirTipo(arquivo.mimeType),
      atualizadoEm: arquivo.modifiedTime ?? null,
      tamanhoBytes: arquivo.size ? Number(arquivo.size) : null,
      // Endereço para ver o arquivo dentro do nosso site
      visualizar: `https://drive.google.com/file/d/${arquivo.id}/preview`,
      // Endereço para baixar o arquivo
      baixar: `https://drive.google.com/uc?export=download&id=${arquivo.id}`,
      // Imagem de capa do arquivo (miniatura)
      miniatura: `https://drive.google.com/thumbnail?id=${arquivo.id}&sz=w600`,
    }))

    res.setHeader(
      'Cache-Control',
      'no-store, s-maxage=15, stale-while-revalidate=45',
    )
    res.status(200).json({ pasta, arquivos })
  } catch {
    // 5.7: Se a internet do servidor falhar, avisa sem mostrar detalhes
    res.status(502).json({ erro: 'Falha ao consultar o Drive.' })
  }
}