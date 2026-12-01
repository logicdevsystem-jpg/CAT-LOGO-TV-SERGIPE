# Catalogo TV Sergipe

Aplicacao React que apresenta os materiais comerciais e projetos da TV Sergipe.

## Desenvolvimento

```powershell
npm install
npm run dev
```

## Qualidade

```powershell
npm run test
npm run lint
npm run build
```

## Integracao com Google Drive

Configure `GOOGLE_DRIVE_API_KEY` no ambiente da Vercel ou em `.env.local` no
desenvolvimento local. A API aceita somente as tres pastas configuradas em
`api/arquivos.ts`:

- `/api/arquivos?pasta=55-anos`
- `/api/arquivos?pasta=book-2027`
- `/api/arquivos?pasta=videos-2027`

A listagem percorre todas as paginas do Google Drive. O catalogo atualiza a
consulta ao abrir a pagina, a cada 30 segundos e ao retornar o foco ou a
visibilidade da aba.

A rota `/api/arquivo` preserva os pedidos HTTP `Range` e informa o tamanho do
arquivo, permitindo que o PDF.js carregue apenas os blocos necessarios para as
paginas visiveis do PDF.
