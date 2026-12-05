<script setup>
import { computed } from "vue";
import { gameImages } from "../data/gameImages.js";

const props = defineProps({
  game: { type: Object, required: true },
  quantity: { type: Number, default: 0 }
});

const emit = defineEmits(["add-to-cart", "update-qty"]);
const isDiscounted = computed(() => Number(props.game.oldPrice) > Number(props.game.price));
const discountPercent = computed(() => isDiscounted.value
  ? Math.round((1 - Number(props.game.price) / Number(props.game.oldPrice)) * 100)
  : 0);
const imageUrl = computed(() => gameImages[props.game.title] || "/images/colonizers.svg");
const formattedPrice = (value) => `${Number(value).toLocaleString("ru-RU")} ₽`;
</script>

<template>
  <article class="product-card game-card" :class="{ 'game-card_discounted': isDiscounted }">
    <div class="product-card__image">
      <img :src="imageUrl" :alt="`Иллюстрация настольной игры «${props.game.title}»`" width="520" height="380" loading="lazy">
    </div>
    <div class="product-card__body">
      <span v-if="isDiscounted" class="product-card__badge product-card__badge_warm">Скидка {{ discountPercent }}%</span>
      <h3 class="product-card__title"><RouterLink :to="{ name: 'detail', params: { id: props.game.id } }">{{ props.game.title }}</RouterLink></h3>
      <p class="game-card__players">Игроки: {{ props.game.minPlayers }}–{{ props.game.maxPlayers }}</p>
      <p class="game-card__rating">Рейтинг: {{ props.game.rating }}</p>
      <div class="price-row">
        <span v-if="isDiscounted" class="price-row__old">{{ formattedPrice(props.game.oldPrice) }}</span>
        <strong class="price-row__current">{{ formattedPrice(props.game.price) }}</strong>
      </div>
      <div class="game-card__actions">
        <button class="button button_primary button_small" type="button" @click="emit('add-to-cart', props.game)">В корзину</button>
        <div v-if="props.quantity > 0" class="quantity-control" aria-label="Количество экземпляров в корзине">
          <button class="button button_ghost button_small" type="button" :aria-label="`Уменьшить количество: ${props.game.title}`" @click="emit('update-qty', { id: props.game.id, change: -1 })">−</button>
          <span>{{ props.quantity }}</span>
          <button class="button button_ghost button_small" type="button" :aria-label="`Увеличить количество: ${props.game.title}`" @click="emit('update-qty', { id: props.game.id, change: 1 })">+</button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.game-card { height: 100%; }
.game-card__players, .game-card__rating { margin: 0; color: #65766b; font-size: .9rem; }
.game-card__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; width: 100%; margin-top: auto; padding-top: 8px; }
.quantity-control { display: inline-flex; align-items: center; gap: 9px; font-weight: 700; }
</style>
