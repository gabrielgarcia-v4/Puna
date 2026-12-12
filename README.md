# Puna Studios — site

Site institucional da Puna, construído sobre a mesma base da LP de SPAs Jacuzzi (`D:\cLAUDE\jacuzzi-lovable`).

Stack: Vite, React, TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger, SplitText) e Lenis.

## Regra de animação (herdada da LP Jacuzzi)

- Scroll: uma única instância do Lenis (`src/components/SmoothScroll.tsx`).
- Movimento: sempre GSAP, importado de `src/lib/gsap.ts`. Animação de scroll com ScrollTrigger dentro de `useGSAP`.
- Hovers com movimento: atributo `data-hover` (`src/components/HoverEffects.tsx`).
- Respeitar `prefers-reduced-motion` com `gsap.matchMedia()`.

## Direção visual

"Acabamento de estúdio, atitude de rua": cozinha de restaurante à noite (carvão + luz âmbar), comanda de papel,
palavra escrita à mão, granulação de filme e um azul cobalto chapado só na vitrine de clientes.
O símbolo é a chama desenhada à mão (`public/marca/chama.png`), não segue o manual antigo da marca.

## Onde fica cada coisa

- `src/content/site.ts` — todos os textos: sequência, manifesto, cardápio (serviços), clientes e contato.
- `src/components/` — uma seção por arquivo: Hero, Faixa, Sequencia (corte seco fixado), Manifesto, Cardapio (comandas), Clientes (flipbook), Footer, Grao (granulação).
- `src/components/ui.tsx` — `Chama` (máscara, cor vem de `text-*`), `Rotulo`, `Arrow`.
- `src/index.css` — paleta (carvão, papel, chama, brasa, cobalto), fontes (Archivo largo, IBM Plex Mono, Rock Salt) e as "luzes" que fazem as vezes de filmagem.
- `public/brand/` — arquivos da identidade antiga (não usados no site atual).

## Próximo passo de conteúdo

Os quadros de frase da `Sequencia` passam sobre clipes curtos em `public/midia` (sem som, em loop); as luzes em CSS dão o tom por cima.
Quando houver filmagem real dos clientes, ela entra ali.

## Pendências antes de publicar

- Confirmar com cada cliente se o nome pode aparecer na seção Clientes.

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
