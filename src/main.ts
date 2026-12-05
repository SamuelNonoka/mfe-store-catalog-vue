import { createCartStore } from "@mfe-store/contracts";
import { mount } from "./mount";

mount(document.getElementById("app")!, { store: createCartStore() });
