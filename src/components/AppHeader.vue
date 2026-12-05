<script setup>
import { storeToRefs } from "pinia";
import { useCartStore } from "../stores/cart";
const collection = useCartStore();
const { totalCount } = storeToRefs(collection);
</script>

<template>
  <header class="header">
    <p class="header__eyebrow">Настольные игры для хорошего вечера</p>
    <h1 class="header__title">Магазин настольных игр «ИгроМир»</h1>
    <p class="header__description">Выберите игру для следующего вечера, добавьте её в корзину и оформите заказ.</p>
  </header>
  <nav class="page__navigation navigation" aria-label="Основная навигация">
    <ul class="navigation__list">
      <li><RouterLink class="navigation__link" active-class="navigation__link_current" to="/">Главная</RouterLink></li>
      <li><RouterLink class="navigation__link" active-class="navigation__link_current" to="/catalog">Каталог</RouterLink></li>
      <li><RouterLink class="navigation__link" active-class="navigation__link_current" to="/collection">Корзина ({{ totalCount }})</RouterLink></li>
      <li><RouterLink class="navigation__link" active-class="navigation__link_current" to="/checkout">Оформление заказа</RouterLink></li>
    </ul>
  </nav>
</template>
