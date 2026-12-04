This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

Para ver e personalizar o robô low poly, consulte [a documentação do personagem](docs/personagem.md).

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Sala de exposição

Na branch `feature/sala-exposicao`, abra `/exposicao` ou use **Sala de exposição**
na tela inicial. O catálogo inclui o robô, os três mobs, as três skins de boss
e as quatro armas, reutilizando os modelos do jogo em uma cena independente.
Os bosses usam as skins dos mobs e a escala do primeiro encontro (nível 10);
o enquadramento é normalizado por peça para permitir a inspeção dos detalhes.

- **Setas esquerda/direita:** girar o objeto.
- **Setas cima/baixo:** inclinar o objeto.
- **Arrastar com o mouse ou toque:** orbitar a câmera.
- **Scroll ou botões de zoom:** aproximar e afastar.
- **R ou Restaurar enquadramento:** voltar à vista inicial.
- Os controles permitem pausar a animação, ativar giro automático e trocar
  entre luz suave, quente e neon.

A exposição não inicia a partida nem altera atributos de combate.
