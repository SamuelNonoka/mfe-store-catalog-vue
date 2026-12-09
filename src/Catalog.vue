<script setup lang="ts">
import type { ICartStore, Product } from "@mfe-store/contracts";
import { useCart } from "./useCart";

type CatalogItem = Product & {
  desc: string;
  /** Arquivo em public/. */
  image: string;
};

const props = defineProps<{ store: ICartStore }>();
const cart = useCart(props.store);

const products: CatalogItem[] = [
  { id: "p1", name: "Teclado mecânico", desc: "ABNT2, switches táteis", price: 399.9, image: "teclado.jpg" },
  { id: "p2", name: "Mouse sem fio", desc: "Bluetooth e receptor USB", price: 149.9, image: "mouse.jpg" },
  { id: "p3", name: 'Monitor 27"', desc: "QHD, 75 Hz", price: 1499, image: "monitor.jpg" },
  { id: "p4", name: "Headset", desc: "Microfone com cancelamento de ruído", price: 299.9, image: "headset.jpg" },
  { id: "p5", name: "Webcam Full HD", desc: "1080p com microfone embutido", price: 249.9, image: "webcam.jpg" },
  { id: "p6", name: "Hub USB-C", desc: "7 portas, HDMI 4K", price: 189.9, image: "hub.jpg" },
];

// Remote de Module Federation: "/x.jpg" resolveria contra o host, e BASE_URL vira "/" no dev.
// A origem do próprio módulo é sempre a do catálogo, em dev e em build.
const origin = new URL(import.meta.url).origin;
const asset = (file: string) => `${origin}/${file}`;

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const qtyOf = (id: string) =>
  cart.value.items.find((i) => i.id === id)?.qty ?? 0;

const inCartLabel = (qty: number) =>
  `${qty} ${qty === 1 ? "unidade" : "unidades"} no carrinho`;

// Só os campos do contrato vão para a store compartilhada.
const add = ({ id, name, price }: CatalogItem) => props.store.add({ id, name, price });
</script>

<template>
  <section class="min-w-0 font-sans text-[15px]/normal text-ink">
    <h1 class="m-0 mb-1 font-display text-[32px]/[1.15] font-bold">
      Periféricos para o seu setup
    </h1>
    <p class="m-0 mb-6 text-muted">
      Escolha os produtos, revise o carrinho e finalize a compra.
    </p>

    <div class="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
      <article
        v-for="p in products"
        :key="p.id"
        class="box-border flex flex-col gap-3 overflow-hidden rounded-2xl border border-solid border-line bg-white p-4"
      >
        <img
          :src="asset(p.image)"
          alt=""
          loading="lazy"
          class="-mx-4 -mt-4 block h-32 w-[calc(100%+2rem)] max-w-none bg-[#edeff3] object-cover"
        />

        <div class="flex flex-col gap-0.5">
          <h2 class="m-0 text-base font-semibold">{{ p.name }}</h2>
          <p class="m-0 text-[13px] text-muted">{{ p.desc }}</p>
        </div>

        <div class="mt-auto flex items-center justify-between gap-2">
          <span class="text-[17px] font-semibold">{{ brl.format(p.price) }}</span>
          <button
            type="button"
            class="min-h-11 cursor-pointer rounded-[10px] border-0 bg-accent px-4 font-sans text-[15px] font-semibold text-white hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
            :aria-label="`Adicionar ${p.name} ao carrinho`"
            @click="add(p)"
          >
            Adicionar
          </button>
        </div>

        <p
          v-if="qtyOf(p.id)"
          class="m-0 text-[13px] font-medium text-success"
          aria-live="polite"
        >
          {{ inCartLabel(qtyOf(p.id)) }}
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap");

/* Sem preflight: o catálogo roda dentro do shell, ao lado de outros MFEs.
   Tema inline porque o scoped prefixa os seletores e as variáveis de :root não chegariam aos elementos. */
@import "tailwindcss/theme.css" layer(theme) theme(inline);
@import "tailwindcss/utilities.css" layer(utilities);

@theme inline {
  --color-ink: #16181d;
  --color-muted: #5b606b;
  --color-line: #e3e3de;
  --color-accent: #2348d6;
  --color-accent-hover: #1a36a3;
  --color-success: #1e6b3f;

  --font-sans: Inter, system-ui, sans-serif;
  --font-display: "Space Grotesk", system-ui, sans-serif;
}
</style>
