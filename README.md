# Prisma — gerenciador de produtos

Aplicação de gerenciamento de produtos criada com Next.js, React, TypeScript, Tailwind CSS e shadcn/ui. Os dados são lidos e gravados em uma API do [MockAPI](https://mockapi.io/).

## Funcionalidades

- Listar, buscar, criar, editar e excluir produtos.
- Exibir totais de produtos e marcas.
- Interface responsiva em português.
- Mostrar erros da API e estado de configuração ausente.

Cada produto usa o formato:

```json
{
  "id": "gerado-pelo-mockapi",
  "nome": "Fone sem fio",
  "marca": "Acme"
}
```

## Configuração do MockAPI

1. Crie um projeto no [MockAPI](https://mockapi.io/) ou abra um projeto existente.
2. Crie um recurso chamado `produtos`.
3. Mantenha o campo `id` e adicione os campos `nome` e `marca` como texto.
4. Copie a URL do recurso, por exemplo `https://<projeto>.mockapi.io/api/v1/produtos`.

Defina essa URL em `NEXT_PUBLIC_MOCKAPI_URL`. Para desenvolvimento local, copie `.env.example` para `.env.local` e substitua o endereço de exemplo:

```bash
cp .env.example .env.local
npm install
npm run dev
```

O endereço deve apontar para o recurso `produtos` (não apenas para a raiz do projeto MockAPI).

## Scripts

```bash
npm run dev     # desenvolvimento
npm run lint    # ESLint
npm run build   # build de produção
npm start       # executar o build localmente
```

## Deploy na Vercel

Importe este repositório na [Vercel](https://vercel.com/new), configure `NEXT_PUBLIC_MOCKAPI_URL` nas variáveis de ambiente do projeto e faça o deploy. Como essa variável é pública e usada pelo navegador, ela deve conter somente a URL do recurso MockAPI, nunca credenciais ou segredos.
