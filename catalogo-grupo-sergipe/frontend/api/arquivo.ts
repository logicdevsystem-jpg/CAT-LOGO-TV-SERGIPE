import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

async function* lerEmPartes(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return
      yield value
    }
  } finally {
    reader.releaseLock()
  }
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  const id = String(req.query.id ?? '')
  const tipo = String(req.query.tipo ?? '')
  const ehPdf = tipo === 'pdf'
  const chave = process.env.GOOGLE_DRIVE_API_KEY

  if (!id) {
    res.status(400).json({ erro: 'Arquivo não informado.' })
    return
  }

  if (!chave) {
    res.status(500).json({ erro: 'Chave da API do Drive não configurada.' })
    return
  }

  try {
    const urlArquivo = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}`
    let tamanhoArquivo: number | undefined

    if (!req.headers.range) {
      const parametrosMetadados = new URLSearchParams({
        fields: 'size',
        key: chave,
      })
      const respostaMetadados = await fetch(
        `${urlArquivo}?${parametrosMetadados}`,
      )

      if (!respostaMetadados.ok) {
        res.status(502).json({ erro: 'Não foi possível consultar o arquivo.' })
        return
      }

      const metadados = (await respostaMetadados.json()) as { size?: string }
      tamanhoArquivo = Number(metadados.size)
      if (!Number.isSafeInteger(tamanhoArquivo) || tamanhoArquivo <= 0) {
        res.status(502).json({ erro: 'Não foi possível determinar o tamanho do arquivo.' })
        return
      }
    }

    const parametrosConteudo = ehPdf
      ? new URLSearchParams({
          id,
          export: 'download',
          confirm: 't',
        })
      : new URLSearchParams({
          alt: 'media',
          key: chave,
        })
    const urlConteudo = ehPdf
      ? `https://drive.usercontent.google.com/download?${parametrosConteudo}`
      : `${urlArquivo}?${parametrosConteudo}`
    const resposta = await fetch(
      urlConteudo,
      {
        headers: req.headers.range ? { Range: req.headers.range } : undefined,
      },
    )

    if (!resposta.ok) {
      res.status(502).json({ erro: 'Não foi possível abrir o arquivo.' })
      return
    }

    res.setHeader(
      'Content-Type',
      ehPdf
        ? 'application/pdf'
        : resposta.headers.get('content-type') ?? 'application/octet-stream',
    )
    res.setHeader('Content-Disposition', 'inline')
    const acceptRanges = resposta.headers.get('accept-ranges')
    if (acceptRanges) {
      res.setHeader('Accept-Ranges', acceptRanges)
    } else if (tamanhoArquivo || resposta.status === 206) {
      res.setHeader('Accept-Ranges', 'bytes')
    }
    const contentRange = resposta.headers.get('content-range')
    if (contentRange) {
      res.setHeader('Content-Range', contentRange)
    }
    const contentLength =
      resposta.headers.get('content-length') ??
      (resposta.status === 200 && tamanhoArquivo
        ? String(tamanhoArquivo)
        : null)
    if (contentLength) res.setHeader('Content-Length', contentLength)
    res.status(resposta.status)
    if (resposta.status === 200 || resposta.status === 206) {
      res.setHeader('Cache-Control', 'public, max-age=120')
      res.setHeader(
        'Vercel-CDN-Cache-Control',
        'max-age=3600, stale-while-revalidate=3600, stale-if-error=86400',
      )
      res.setHeader('Vary', 'Range')
    }

    if (resposta.body) {
      await pipeline(Readable.from(lerEmPartes(resposta.body)), res)
    } else {
      res.end()
    }
  } catch {
    if (res.headersSent) {
      res.destroy()
      return
    }

    res.status(502).json({ erro: 'Falha ao abrir o arquivo.' })
  }
}
