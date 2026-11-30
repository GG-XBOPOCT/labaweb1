<script setup>
import GameCard from "./GameCard.vue";

const props = defineProps({
  items: { type: Array, required: true },
  cart: { type: Array, required: true }
});
const emit = defineEmits(["add-to-cart", "update-qty"]);
const getQuantity = (id) => props.cart.find((item) => item.id === id)?.quantity || 0;
</script>

<template>
  <div v-if="props.items.length > 0" class="catalog-grid" aria-label="Каталог настольных игр">
    <GameCard
      v-for="item in props.items"
      :key="item.id"
      :game="item"
      :quantity="getQuantity(item.id)"
      @add-to-cart="emit('add-to-cart', $event)"
      @update-qty="emit('update-qty', $event)"
    />
  </div>
  <div v-else class="empty-state">
    <h3>По вашему запросу ничего не найдено</h3>
    <p>Измените условия поиска или сбросьте фильтры.</p>
    <slot name="empty-action"></slot>
  </div>
</template>
