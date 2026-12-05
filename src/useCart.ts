import { shallowRef, onUnmounted } from "vue";
import type { ICartStore } from "@mfe-store/contracts";

export function useCart(store: ICartStore) {
  const state = shallowRef(store.get());
  const unsubscribe = store.subscribe(() => {
    state.value = store.get();
  });
  onUnmounted(unsubscribe); // evita vazamento ao desmontar
  return state;
}
