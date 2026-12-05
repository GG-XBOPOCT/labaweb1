<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useCatalogStore } from "../stores/catalog";
import { useCartStore } from "../stores/cart";
import { gameImages } from "../data/gameImages.js";
const route = useRoute();
const catalog = useCatalogStore();
const cart = useCartStore();
const game = computed(() => catalog.getById(route.params.id));
const imageUrl = computed(() => game.value ? (gameImages[game.value.title] || "/images/colonizers.svg") : "");
const quantity = computed(() => cart.items.find((item) => String(item.id) === String(route.params.id))?.quantity || 0);
onMounted(() => { catalog.loadGames(); });
</script>

<template>
  <section class="section main__section">
    <p class="section__eyebrow">Карточка товара</p>
    <template v-if="game">
      <h2 class="section__title">{{ game.title }}</h2>
      <div class="product-detail">
        <figure class="product-detail__figure"><img class="product-detail__image" :src="imageUrl" :alt="`Настольная игра ${game.title}`"><figcaption class="product-detail__caption">{{ game.title }}</figcaption></figure>
        <div class="product-detail__intro">
          <p>{{ game.description }}</p>
          <ul class="spec-list">
            <li class="spec-list__item"><span class="spec-list__name">Жанр</span><strong>{{ game.genre }}</strong></li>
            <li class="spec-list__item"><span class="spec-list__name">Количество игроков</span><strong>{{ game.minPlayers }}–{{ game.maxPlayers }}</strong></li>
            <li class="spec-list__item"><span class="spec-list__name">Возрастные ограничения</span><strong>{{ game.age?.label || "Не указаны" }}</strong></li>
            <li class="spec-list__item"><span class="spec-list__name">Рейтинг</span><strong>{{ game.rating }}</strong></li>
            <li class="spec-list__item"><span class="spec-list__name">Цена</span><strong>{{ Number(game.price).toLocaleString("ru-RU") }} ₽</strong></li>
          </ul>
          <p><strong>Особенности:</strong> {{ game.features?.join(", ") }}</p>
          <div class="product-detail__actions">
            <button class="button button_primary" type="button" @click="cart.addGame(game)">Добавить в корзину</button>
            <span v-if="quantity" class="notice" role="status">В корзине: {{ quantity }} шт.</span>
            <RouterLink class="button button_secondary" to="/collection">Открыть корзину</RouterLink>
          </div>
        </div>
      </div>
      <div class="game-information">
        <section class="game-information__section"><h3>Правила игры</h3><p>{{ game.rules || "Правила игры уточняются." }}</p></section>
        <section class="game-information__section"><h3>Комплектация</h3><p>{{ game.contents || "Состав комплекта указан в инструкции производителя." }}</p></section>
      </div>
    </template>
    <div v-else class="empty-state"><h2>Игра не найдена</h2><p>Проверьте адрес страницы или вернитесь в каталог.</p><RouterLink class="button button_primary" to="/catalog">В каталог</RouterLink></div>
  </section>
</template>

<style scoped lang="scss">
.game-information { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; margin-top: 30px; }
.game-information__section { padding: 20px; border: 1px solid #dce5dc; border-radius: 12px; background: #fff; }
.game-information__section h3 { margin-top: 0; }
.game-information__section p { line-height: 1.65; }
@media (max-width: 700px) { .game-information { grid-template-columns: 1fr; } }
</style>
