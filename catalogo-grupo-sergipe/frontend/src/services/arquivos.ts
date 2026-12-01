// ============================================================
// services/arquivos.ts — Pede ao backend a lista de arquivos de uma pasta
// ============================================================

// BLOCO 1: Formato de um arquivo
// Descreve o que o backend devolve para cada PDF ou vídeo.
export type Arquivo = {
  id: string // código do arquivo no Drive
  nome: string // nome para mostrar (sem a extensão)
  tipo: 'pdf' | 'video' | 'imagem' | 'outro'
  atualizadoEm: string | null // data da última alteração
  tamanhoBytes: number | null // tamanho do arquivo no Drive
  visualizar: string // endereço para ver o arquivo dentro do site
  baixar: string // endereço para baixar o arquivo
  miniatura: string // imagem de capa do arquivo
}

// BLOCO 2: Nomes das pastas
// São os mesmos nomes aceitos pelo backend (api/arquivos.ts).
// Se digitar um nome diferente, o TypeScript avisa o erro.
export type NomeDaPasta = '55-anos' | 'book-2027' | 'videos-2027'

// BLOCO 3: Formato da resposta completa do backend
type RespostaApi = {
  pasta: string
  arquivos: Arquivo[]
}

// BLOCO 4: Função que busca os arquivos
// Uso: const lista = await buscarArquivos('book-2027')
export async function buscarArquivos(pasta: NomeDaPasta): Promise<Arquivo[]> {
  // Faz o pedido ao backend, que consulta o Google Drive
  const resposta = await fetch(`/api/arquivos?pasta=${pasta}`, {
    cache: 'no-store',
  })

  // Se o backend avisar que deu erro, interrompe e informa
  if (!resposta.ok) {
    throw new Error('Não foi possível carregar os arquivos.')
  }

  // Converte a resposta e devolve só a lista de arquivos
  const dados = (await resposta.json()) as RespostaApi
  return dados.arquivos
}