<script setup>
import { onMounted } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog";
import { useCartStore } from "../stores/cart";
import GameCard from "../components/GameCard.vue";
const route = useRoute();
const catalog = useCatalogStore();
const collection = useCartStore();
const { popularGames, isLoading, error } = storeToRefs(catalog);
onMounted(() => { catalog.loadGames(); });
</script>
<template>
  <section v-if="route.query.order === 'success'" class="notice" role="status">Заказ успешно оформлен. Корзина очищена.</section>
  <section class="section section_intro main__section">
    <p class="section__eyebrow">Добро пожаловать</p><h2 class="section__title">Настольные игры для вашей компании</h2>
    <p class="section__text text">В «ИгроМире» можно выбрать игру для семейного вечера, дружеской встречи или большой компании.</p>
    <RouterLink class="button button_primary" to="/catalog">Перейти в каталог</RouterLink>
  </section>
  <section class="section main__section">
    <h2 class="section__title">Популярные игры</h2>
    <p v-if="isLoading" role="status">Обновление каталога...</p><p v-if="error" class="notice" role="status">{{ error }}</p>
    <div class="home-grid">
      <GameCard v-for="game in popularGames" :key="game.id" :game="game"
        :quantity="collection.items.find(item => item.id === game.id)?.quantity || 0"
        @add-to-cart="collection.addGame" @update-qty="collection.updateQty($event.id, $event.change)" />
    </div>
    <RouterLink class="button button_secondary" to="/catalog">Все настольные игры</RouterLink>
  </section>
</template>
