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

function criarRequisicao(range?: string): VercelRequest {
  return {
    query: { id: 'pdf-1' },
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
          headers: { 'Content-Type': 'application/pdf' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const resposta = criarResposta()
    const corpo = lerCorpo(resposta)
    await handler(criarRequisicao(), resposta as unknown as VercelResponse)

    expect(resposta.statusCode).toBe(200)
    expect(resposta.headersMap.get('accept-ranges')).toBe('bytes')
    expect(resposta.headersMap.get('content-length')).toBe('338791312')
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
      criarRequisicao('bytes=0-1'),
      resposta as unknown as VercelResponse,
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][1]).toEqual({
      headers: { Range: 'bytes=0-1' },
    })
    expect(resposta.statusCode).toBe(206)
    expect(resposta.headersMap.get('content-range')).toBe('bytes 0-1/100')
    expect(resposta.headersMap.get('content-length')).toBe('2')
    expect((await corpo).toString('hex')).toBe('0102')
  })
})
