import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import CatalogView from "../views/CatalogView.vue";
import CollectionView from "../views/CollectionView.vue";
import CheckoutView from "../views/CheckoutView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/catalog", name: "catalog", component: CatalogView },
    { path: "/game/:id", name: "detail", component: () => import("../views/DetailView.vue") },
    { path: "/collection", name: "collection", component: CollectionView },
    { path: "/checkout", name: "checkout", component: CheckoutView },
    { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundView.vue") }
  ],
  scrollBehavior() { return { top: 0 }; }
});

export default router;
