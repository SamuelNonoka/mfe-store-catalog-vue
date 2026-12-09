# mfe-store-catalog-vue

Microfrontend do **catálogo de produtos** do **mfe-store**, feito em Vue 3.

Este repositório é um *remote* de [Module Federation](https://module-federation.io/). Ele mostra a vitrine de produtos e envia os itens escolhidos para o carrinho, por meio de uma store compartilhada. Ele roda dentro do host [mfe-store-shell](https://github.com/SamuelNonoka/mfe-store-shell), mas também pode rodar sozinho.

- **Produção:** https://mfe-store-catalog-vue.vercel.app/
- **Shell (host):** [SamuelNonoka/mfe-store-shell](https://github.com/SamuelNonoka/mfe-store-shell)
- **Contratos compartilhados:** [SamuelNonoka/mfe-store-contracts](https://github.com/SamuelNonoka/mfe-store-contracts)

## O mfe-store

O mfe-store é uma loja dividida em microfrontends independentes. Cada um tem seu próprio repositório e seu próprio deploy:

| Repositório                | Papel                                          | Porta local |
| -------------------------- | ---------------------------------------------- | ----------- |
| `mfe-store-shell`          | Host: layout, rotas e store única do carrinho  | 3000        |
| **`mfe-store-catalog-vue`** | **Catálogo de produtos (este repositório)**   | **3001**    |
| `mfe-store-cart-react`     | Carrinho                                       | 3002        |
| `mfe-store-checkout-react` | Checkout                                       | 3003        |
| `mfe-store-contracts`      | Tipos, store e eventos usados por todos        | (pacote)    |

## Stack

- Vue 3 (`<script setup>`) + TypeScript
- Vite + [`@module-federation/vite`](https://github.com/module-federation/vite)
- Tailwind CSS v4
- [`@mfe-store/contracts`](https://github.com/SamuelNonoka/mfe-store-contracts) (instalado direto do GitHub)

## Pré-requisitos

- Node.js 22 ou superior e npm
- `git` instalado, porque o `npm install` baixa `@mfe-store/contracts` do GitHub

## Instalação

```bash
git clone git@github.com:SamuelNonoka/mfe-store-catalog-vue.git
cd mfe-store-catalog-vue
npm install
cp .env.example .env
```

No `.env`, defina a URL pública do catálogo, ou seja, o endereço que o navegador usa para acessá-lo:

```env
# desenvolvimento local
PUBLIC_URL=http://localhost:3001
```

## Uso

### Sozinho (standalone)

```bash
npm run dev
```

Acesse http://localhost:3001. Nesse modo, o [src/main.ts](src/main.ts) cria uma store de carrinho local, então dá para usar o catálogo sem o shell.

### Dentro do shell

1. Neste repositório, rode `npm run dev` (porta 3001).
2. No `mfe-store-shell`, aponte o `.env` para o catálogo:
   ```env
   MFE_STORE_CATOLOG_VUE_URL=http://localhost:3001
   ```
3. No shell, rode `npm run dev` e acesse http://localhost:3000.

Para ter a loja completa, suba também o carrinho (3002) e o checkout (3003). Se um remote não estiver no ar, o shell mostra uma mensagem de "indisponível" no lugar dele, e o resto da página continua funcionando.

### Build e preview

```bash
npm run build     # checa os tipos (vue-tsc) e gera o build em dist/
npm run preview   # serve o build em http://localhost:3001
```

### Docker

```bash
docker build --build-arg PUBLIC_URL=http://localhost:3001 -t mfe-store-catalog-vue .
docker run --rm -p 3001:80 mfe-store-catalog-vue
```

A imagem gera o build com Node e serve os arquivos com nginx ([nginx.conf](nginx.conf)).

## Como funciona

```mermaid
flowchart LR
  Shell["mfe-store-shell<br/>(host)"] -- "1. baixa remoteEntry.js" --> Catalog["mfe-store-catalog-vue<br/>(remote)"]
  Shell -- "2. mount(el, { store })" --> Catalog
  Catalog -- "3. store.add(produto)" --> Store[("Store do carrinho<br/>@mfe-store/contracts")]
  Store -- "4. subscribe" --> Catalog
  Store -- "4. subscribe" --> Cart["mfe-store-cart-react"]
  Store -- "4. subscribe" --> Shell
```

1. **Exposição via Module Federation.** O [vite.config.ts](vite.config.ts) publica o remote `mfe_store_catalog_vue`, com o arquivo de entrada `remoteEntry.js` (e um `mf-manifest.json`). O único módulo exposto é `./mount`. O `vue` é compartilhado como *singleton*, para não carregar duas cópias.

2. **Contrato de montagem.** O shell importa `mfe_store_catalog_vue/mount` e chama `mount(el, { store })`. A função em [src/mount.ts](src/mount.ts) segue o tipo `MountFn` de `@mfe-store/contracts`: cria o app Vue com o componente `Catalog` no elemento recebido e devolve uma função que desmonta o app. Assim o shell não precisa saber que o catálogo usa Vue.

3. **Store compartilhada.** O shell cria uma única store de carrinho (`createCartStore()`) e a passa para todos os remotes. O catálogo:
   - chama `store.add({ id, name, price })` ao clicar em "Adicionar". Só vão para a store os campos previstos no contrato `Product`; dados que só existem no catálogo, como descrição e imagem, ficam de fora;
   - lê o estado com o composable [src/useCart.ts](src/useCart.ts), que assina a store (`subscribe`) e guarda o estado em um `shallowRef`. Assim o card mostra quantas unidades já estão no carrinho. A assinatura é cancelada quando o componente é desmontado.

   O carrinho (React) e o contador do shell assinam a mesma store, então tudo se atualiza junto, sem comunicação direta entre os microfrontends.

4. **Assets com URL absoluta.** Como o catálogo roda dentro da página do shell, um caminho como `/teclado.jpg` seria buscado no domínio do shell. Para evitar isso:
   - `PUBLIC_URL` vira o `base` do Vite, então o build gera URLs absolutas para JS e CSS;
   - as imagens de [public/](public/) são montadas a partir da origem do próprio módulo (`new URL(import.meta.url).origin`), o que funciona tanto em dev quanto no build.

5. **CORS e cache.** Como o shell carrega o catálogo de outra origem, o servidor de dev e o [nginx.conf](nginx.conf) liberam CORS. O `remoteEntry.js` e o `mf-manifest.json` são servidos sem cache, para que o shell sempre pegue a versão mais nova.

## Estrutura

```
src/
  main.ts        # entrada standalone: cria uma store local e monta o catálogo
  mount.ts       # função exposta ao shell (mount/unmount)
  Catalog.vue    # vitrine de produtos
  useCart.ts     # composable que assina a store do carrinho
public/          # imagens dos produtos e favicon
vite.config.ts   # Module Federation, Tailwind e PUBLIC_URL
Dockerfile       # build Node + serve com nginx
nginx.conf       # CORS e cache do remoteEntry
```

## Deploy

O catálogo está publicado na Vercel em https://mfe-store-catalog-vue.vercel.app/.

Para publicar:

1. Configure a variável de ambiente `PUBLIC_URL=https://mfe-store-catalog-vue.vercel.app` no projeto da Vercel. Ela é lida no momento do build.
2. No shell de produção, aponte `MFE_STORE_CATOLOG_VUE_URL` para a mesma URL. O shell vai carregar `https://mfe-store-catalog-vue.vercel.app/remoteEntry.js`.
