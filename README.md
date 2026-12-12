# Puna Studios — site

Site institucional da Puna, construído sobre a mesma base da LP de SPAs Jacuzzi (`D:\cLAUDE\jacuzzi-lovable`).

Stack: Vite, React, TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger, SplitText) e Lenis.

## Regra de animação (herdada da LP Jacuzzi)

- Scroll: uma única instância do Lenis (`src/components/SmoothScroll.tsx`).
- Movimento: sempre GSAP, importado de `src/lib/gsap.ts`. Animação de scroll com ScrollTrigger dentro de `useGSAP`.
- Hovers com movimento: atributo `data-hover` (`src/components/HoverEffects.tsx`).
- Respeitar `prefers-reduced-motion` com `gsap.matchMedia()`.

## Direção visual

"Acabamento de estúdio, atitude de rua", com um conceito só: **Puna é "nascente" em maori**.
A água brota da pedra, encontra caminho e chega na rua. Evitar vocabulário de fogo e cozinha: a Puna atende todo tipo de negócio.

- Base: preto `#0a0a0a` e creme `#edd0b6` (Sherwin-Williams SW 6358). Destaque: Classic Blue `#0f4c81` (Pantone 19-4052).
- O azul é escuro: sobre o preto, só em formas e fundos, nunca em texto.
- O símbolo é a pedra de nascente desenhada à mão (`public/marca/pedra.png`); não segue o manual antigo da marca.

## Onde fica cada coisa

- `src/content/site.ts`: todos os textos (sequência, manifesto, serviços, clientes e contato).
- `src/components/`: uma seção por arquivo. Hero, Faixa, Sequencia (corte seco fixado), Manifesto, Curso (serviços como o curso de um rio), Clientes (flipbook), Footer, Grao (granulação).
- `src/components/Agua.tsx`: a água em WebGL (Hero, primeiro quadro da Sequencia e Footer). Só desenha quando está na tela.
- `src/components/ui.tsx`: `Pedra` (máscara, cor vem de `text-*`), `Rotulo`, `Arrow`.
- `src/index.css`: paleta, fontes (Archivo largo, IBM Plex Mono, Rock Salt).
- `public/midia/`: clipes de 4s sem som e fotos de clientes.
- `public/brand/`: arquivos da identidade antiga (não usados no site atual).

## Pendências antes de publicar

- Confirmar com cada cliente se o nome e a imagem podem aparecer na seção Clientes.

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicação

Hospedado na Vercel, conectado a este repositório: cada push na `main` publica sozinho.
A versão 2 fica no branch `v2` e publica em v2.studiopuna.com (projeto `puna-v2` na Vercel).
`vercel.json` faz todos os endereços (ex.: `/clientes/bux-coffee`) abrirem o site, para as futuras páginas de cliente.
Domínio comprado na Hostinger, apontado para a Vercel pelo DNS.
