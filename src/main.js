import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { useCartStore } from "./stores/collection";
import "./assets/scss/style.scss";

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(router);

const cartStore = useCartStore(pinia);
cartStore.$subscribe((mutation, state) => {
  localStorage.setItem("igromir-cart", JSON.stringify({
    items: state.items,
    promoCode: state.promoCode
  }));
}, { detached: true });

app.mount("#app");
