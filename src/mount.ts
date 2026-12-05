import { createApp } from "vue";
import type { MountFn } from "@mfe-store/contracts";
import Catalog from "./Catalog.vue";

export const mount: MountFn = (el, { store }) => {
  const app = createApp(Catalog, { store });
  app.mount(el);
  return () => app.unmount();
};
