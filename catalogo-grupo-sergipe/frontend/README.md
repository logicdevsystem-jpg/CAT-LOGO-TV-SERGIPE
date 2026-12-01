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
paginas visiveis do PDF. Respostas completas e parciais bem-sucedidas sao
armazenadas na CDN da Vercel por uma hora; `Vary: Range` separa os blocos do PDF
para que a CDN nunca entregue um intervalo de bytes incorreto. O navegador pode
reutilizar cada resposta por dois minutos.

O visualizador mostra o progresso do carregamento e guarda as paginas
renderizadas no IndexedDB do navegador, com limite de 32 MB. Assim, paginas ja
abertas podem aparecer como previa enquanto o PDF termina de carregar numa
visita posterior.
