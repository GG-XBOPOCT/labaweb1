<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useCartStore } from "../stores/cart";
import CheckoutForm from "../components/CheckoutForm.vue";
const collection = useCartStore();
const router = useRouter();
const { totalSum, promoDiscount, items, totalCount, positionsCount } = storeToRefs(collection);
const message = ref("");
function applyPromo(code) {
  const valid = collection.applyPromo(code);
  message.value = valid ? "Промокод IGROMIR10 применён." : "Промокод не найден.";
}
function submitOrder(customer) {
  const order = collection.checkout(customer);
  if (!order) { message.value = "Добавьте хотя бы одну игру в корзину."; return; }
  router.push({ name: "home", query: { order: "success" } });
}
</script>
<template>
  <section class="section main__section">
    <p class="section__eyebrow">Оформление</p><h2 class="section__title">Форма заказа</h2>
    <p v-if="!items.length" class="notice">Корзина пуста. Сначала добавьте игры в заказ.</p>
    <template v-else>
      <p class="section__text">Разных игр: {{ positionsCount }}, экземпляров: {{ totalCount }}. Итоговая сумма: <strong>{{ totalSum.toLocaleString("ru-RU") }} ₽</strong>.</p>
      <CheckoutForm :total="totalSum" :promo-discount="promoDiscount" @apply-promo="applyPromo" @submit-order="submitOrder" />
      <p v-if="message" class="notice" role="status">{{ message }}</p>
    </template>
    <RouterLink class="button button_secondary" to="/collection">Вернуться в корзину</RouterLink>
  </section>
</template>
