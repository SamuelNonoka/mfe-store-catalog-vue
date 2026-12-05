<script setup lang="ts">
import type { ICartStore, Product } from "@mfe-store/contracts";
import { useCart } from "./useCart";

const props = defineProps<{ store: ICartStore }>();
const cart = useCart(props.store);

const products: Product[] = [
  { id: "p1", name: "Teclado", price: 199.9 },
  { id: "p2", name: "Mouse", price: 89.9 },
  { id: "p3", name: "Monitor", price: 999 },
];

const qtyOf = (id: string) =>
  cart.value.items.find((i) => i.id === id)?.qty ?? 0;
</script>

<template>
  <section>
    <h2>Catálogo (Vue)</h2>
    <ul>
      <li v-for="p in products" :key="p.id">
        {{ p.name }} — R$ {{ p.price.toFixed(2) }}
        <button @click="store.add(p)">Adicionar</button>
        <span v-if="qtyOf(p.id)"> ({{ qtyOf(p.id) }} no carrinho)</span>
      </li>
    </ul>
  </section>
</template>
