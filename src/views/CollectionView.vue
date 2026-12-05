<script setup>
import { storeToRefs } from "pinia";
import { useCartStore } from "../stores/cart";
const collection = useCartStore();
const { items, totalCount, positionsCount, totalPrice, saleDiscount, promoDiscount, totalSum } = storeToRefs(collection);
</script>
<template>
  <section class="section main__section">
    <p class="section__eyebrow">Покупки</p><h2 class="section__title">Корзина</h2>
    <template v-if="items.length">
      <div class="table-wrap"><table class="order-table">
        <thead><tr><th class="order-table__cell order-table__cell_head">Игра</th><th class="order-table__cell order-table__cell_head">Цена</th><th class="order-table__cell order-table__cell_head">Количество</th><th class="order-table__cell order-table__cell_head">Сумма</th><th class="order-table__cell order-table__cell_head">Действие</th></tr></thead>
        <tbody><tr v-for="item in items" :key="item.id">
          <td class="order-table__cell"><RouterLink :to="{ name: 'detail', params: { id: item.id } }">{{ item.title }}</RouterLink></td>
          <td class="order-table__cell">{{ Number(item.price).toLocaleString("ru-RU") }} ₽</td>
          <td class="order-table__cell"><div class="quantity-control"><button class="button button_ghost button_small" @click="collection.updateQty(item.id, -1)">−</button><strong>{{ item.quantity }}</strong><button class="button button_ghost button_small" @click="collection.updateQty(item.id, 1)">+</button></div></td>
          <td class="order-table__cell">{{ (item.price * item.quantity).toLocaleString("ru-RU") }} ₽</td>
          <td class="order-table__cell"><button class="button button_ghost button_small" @click="collection.removeGame(item.id)">Удалить</button></td>
        </tr></tbody>
      </table></div>
      <dl class="cart-totals">
        <div><dt>Количество экземпляров:</dt><dd>{{ totalCount }}</dd></div>
        <div><dt>Стоимость товаров:</dt><dd>{{ totalPrice.toLocaleString("ru-RU") }} ₽</dd></div>
        <div><dt>Скидка по акционным позициям:</dt><dd>{{ saleDiscount.toLocaleString("ru-RU") }} ₽</dd></div>
        <div v-if="promoDiscount"><dt>Скидка по промокоду:</dt><dd>−{{ promoDiscount.toLocaleString("ru-RU") }} ₽</dd></div>
        <div><dt>Разных игр:</dt><dd>{{ positionsCount }}</dd></div>
        <div v-if="collection.promoCode"><dt>Промокод:</dt><dd>{{ collection.promoCode }}</dd></div>
        <div class="cart-totals__final"><dt>Итого:</dt><dd>{{ totalSum.toLocaleString("ru-RU") }} ₽</dd></div>
      </dl>
      <div class="product-detail__actions"><RouterLink class="button button_primary" to="/checkout">Оформить заказ</RouterLink><button class="button button_ghost" @click="collection.clearCart()">Очистить корзину</button></div>
    </template>
    <div v-else class="empty-state"><p>Корзина пока пуста. Добавьте настольную игру из каталога.</p><RouterLink class="button button_secondary" to="/catalog">Перейти в каталог</RouterLink></div>
  </section>
</template>
