const DATABASE_NAME = 'catalogo-pdf-cache'
const STORE_NAME = 'paginas'
const LIMITE_CACHE_BYTES = 32 * 1024 * 1024
const LIMITE_PAGINA_BYTES = 4 * 1024 * 1024

type PaginaEmCache = {
  chave: string
  imagem: Blob
  tamanho: number
  acessadaEm: number
}

let bancoPromise: Promise<IDBDatabase> | null = null

function abrirBanco(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Este navegador não oferece cache local.'))
  }

  if (!bancoPromise) {
    bancoPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const pedido = indexedDB.open(DATABASE_NAME, 1)

      pedido.onupgradeneeded = () => {
        pedido.result.createObjectStore(STORE_NAME, { keyPath: 'chave' })
      }
      pedido.onsuccess = () => {
        pedido.result.onversionchange = () => pedido.result.close()
        resolve(pedido.result)
      }
      pedido.onerror = () => reject(
        pedido.error ?? new Error('Não foi possível abrir o cache local.'),
      )
      pedido.onblocked = () => reject(
        new Error('O cache local está ocupado por outra aba.'),
      )
    }).catch((erro: unknown) => {
      bancoPromise = null
      throw erro
    })
  }

  return bancoPromise
}

export async function carregarPaginaCache(chave: string): Promise<Blob | null> {
  const banco = await abrirBanco()

  return new Promise((resolve, reject) => {
    const transacao = banco.transaction(STORE_NAME, 'readwrite')
    const armazenamento = transacao.objectStore(STORE_NAME)
    const pedido = armazenamento.get(chave)
    let imagem: Blob | null = null

    pedido.onsuccess = () => {
      const pagina = pedido.result as PaginaEmCache | undefined
      if (!pagina) return

      imagem = pagina.imagem
      armazenamento.put({ ...pagina, acessadaEm: Date.now() })
    }
    transacao.oncomplete = () => resolve(imagem)
    transacao.onerror = () => reject(
      transacao.error ?? new Error('Não foi possível ler o cache local.'),
    )
    transacao.onabort = () => reject(
      transacao.error ?? new Error('A leitura do cache local foi cancelada.'),
    )
  })
}

export async function salvarPaginaCache(
  chave: string,
  imagem: Blob,
): Promise<void> {
  if (imagem.size > LIMITE_PAGINA_BYTES) return

  const banco = await abrirBanco()

  return new Promise((resolve, reject) => {
    const transacao = banco.transaction(STORE_NAME, 'readwrite')
    const armazenamento = transacao.objectStore(STORE_NAME)
    const pedido = armazenamento.getAll()

    pedido.onsuccess = () => {
      const paginas = pedido.result as PaginaEmCache[]
      const outrasPaginas = paginas.filter((pagina) => pagina.chave !== chave)
      let totalBytes = outrasPaginas.reduce(
        (total, pagina) => total + pagina.tamanho,
        imagem.size,
      )

      outrasPaginas.sort((a, b) => a.acessadaEm - b.acessadaEm)
      for (const pagina of outrasPaginas) {
        if (totalBytes <= LIMITE_CACHE_BYTES) break
        armazenamento.delete(pagina.chave)
        totalBytes -= pagina.tamanho
      }

      armazenamento.put({
        chave,
        imagem,
        tamanho: imagem.size,
        acessadaEm: Date.now(),
      } satisfies PaginaEmCache)
    }
    transacao.oncomplete = () => resolve()
    transacao.onerror = () => reject(
      transacao.error ?? new Error('Não foi possível salvar o cache local.'),
    )
    transacao.onabort = () => reject(
      transacao.error ?? new Error('A gravação do cache local foi cancelada.'),
    )
  })
}
