// @vitest-environment node

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { PassThrough } from 'node:stream'
import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/arquivo'

type ResponseStub = PassThrough & {
  headersMap: Map<string, string>
  statusCode: number
  status: (code: number) => ResponseStub
  json: (body: unknown) => ResponseStub
  setHeader: (name: string, value: string | number | readonly string[]) => ResponseStub
}

function criarResposta(): ResponseStub {
  const resposta = new PassThrough() as ResponseStub
  resposta.headersMap = new Map()
  resposta.statusCode = 200
  resposta.status = (code) => {
    resposta.statusCode = code
    return resposta
  }
  resposta.json = () => resposta
  resposta.setHeader = (name, value) => {
    resposta.headersMap.set(name.toLowerCase(), String(value))
    return resposta
  }
  return resposta
}

function criarRequisicao(range?: string, tipo?: string): VercelRequest {
  return {
    query: { id: 'pdf-1', tipo },
    headers: range ? { range } : {},
  } as unknown as VercelRequest
}

function lerCorpo(resposta: ResponseStub): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const partes: Buffer[] = []
    resposta.on('data', (parte: Buffer) => partes.push(parte))
    resposta.on('end', () => resolve(Buffer.concat(partes)))
    resposta.on('error', reject)
  })
}

describe('api/arquivo', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('anuncia tamanho e suporte a ranges na resposta inicial', async () => {
    vi.stubEnv('GOOGLE_DRIVE_API_KEY', 'test-key')
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ size: '338791312' })),
      )
      .mockResolvedValueOnce(
        new Response('conteudo do PDF', {
          headers: { 'Content-Type': 'application/octet-stream' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const resposta = criarResposta()
    const corpo = lerCorpo(resposta)
    await handler(
      criarRequisicao(undefined, 'pdf'),
      resposta as unknown as VercelResponse,
    )

    expect(resposta.statusCode).toBe(200)
    expect(resposta.headersMap.get('accept-ranges')).toBe('bytes')
    expect(resposta.headersMap.get('content-length')).toBe('338791312')
    expect(resposta.headersMap.get('content-type')).toBe('application/pdf')
    expect(resposta.headersMap.get('cache-control')).toBe(
      'public, max-age=120',
    )
    expect(resposta.headersMap.get('vercel-cdn-cache-control')).toBe(
      'max-age=3600, stale-while-revalidate=3600, stale-if-error=86400',
    )
    expect(resposta.headersMap.get('vary')).toBe('Range')
    const urlConteudo = new URL(fetchMock.mock.calls[1][0] as string)
    expect(urlConteudo.origin + urlConteudo.pathname).toBe(
      'https://drive.usercontent.google.com/download',
    )
    expect(urlConteudo.searchParams.get('confirm')).toBe('t')
    expect(urlConteudo.searchParams.get('export')).toBe('download')
    expect(urlConteudo.searchParams.get('id')).toBe('pdf-1')
    expect((await corpo).toString()).toBe('conteudo do PDF')
  })

  it('encaminha pedidos parciais e preserva os headers 206', async () => {
    vi.stubEnv('GOOGLE_DRIVE_API_KEY', 'test-key')
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        new Response(new Uint8Array([1, 2]), {
          status: 206,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Length': '2',
            'Content-Range': 'bytes 0-1/100',
          },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const resposta = criarResposta()
    const corpo = lerCorpo(resposta)
    await handler(
      criarRequisicao('bytes=0-1', 'pdf'),
      resposta as unknown as VercelResponse,
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const urlConteudo = new URL(fetchMock.mock.calls[0][0] as string)
    expect(urlConteudo.origin + urlConteudo.pathname).toBe(
      'https://drive.usercontent.google.com/download',
    )
    expect(urlConteudo.searchParams.get('confirm')).toBe('t')
    expect(fetchMock.mock.calls[0][1]).toEqual({
      headers: { Range: 'bytes=0-1' },
    })
    expect(resposta.statusCode).toBe(206)
    expect(resposta.headersMap.get('content-range')).toBe('bytes 0-1/100')
    expect(resposta.headersMap.get('content-length')).toBe('2')
    expect(resposta.headersMap.get('cache-control')).toBe(
      'public, max-age=120',
    )
    expect(resposta.headersMap.get('vercel-cdn-cache-control')).toBe(
      'max-age=3600, stale-while-revalidate=3600, stale-if-error=86400',
    )
    expect(resposta.headersMap.get('vary')).toBe('Range')
    expect((await corpo).toString('hex')).toBe('0102')
  })
})
