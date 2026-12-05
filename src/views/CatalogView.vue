
<script setup>
import { computed, onMounted, reactive } from "vue";
import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog";
import { useCartStore } from "../stores/cart";
import GameCard from "../components/GameCard.vue";
import FilterBar from "../components/FilterBar.vue";

const catalog = useCatalogStore();
const collection = useCartStore();

const { games, isLoading, error } = storeToRefs(catalog);

const filters = reactive({
  search: "",
  players: 0,
  discountOnly: false,
  sort: "price-asc"
});

const filteredGames = computed(() => {
  const list = Array.isArray(games.value) ? games.value : [];

  const result = list.filter((game) => {
    const name = String(game.title || "")
      .toLowerCase()
      .includes(filters.search.toLowerCase());

    const players =
      filters.players === 0 ||
      (Number(game.minPlayers) <= filters.players &&
       Number(game.maxPlayers) >= filters.players);

    const discount =
      !filters.discountOnly ||
      Number(game.oldPrice || 0) > Number(game.price || 0);

    return name && players && discount;
  });

  return [...result].sort((a, b) => {
    if (filters.sort === "price-asc") return a.price - b.price;
    if (filters.sort === "price-desc") return b.price - a.price;
    if (filters.sort === "rating-asc") return a.rating - b.rating;
    return b.rating - a.rating;
  });
});

function resetFilters() {
  filters.search = "";
  filters.players = 0;
  filters.discountOnly = false;
  filters.sort = "price-asc";
}

onMounted(() => {
  catalog.loadGames();
});
</script>

<template>
  <section class="section main__section">
    <p class="section__eyebrow">Ассортимент</p>
    <h2 class="section__title">Каталог настольных игр</h2>

    <p v-if="isLoading" role="status">
      Обновление каталога...
    </p>

    <p v-if="error" class="notice" role="status">
      {{ error }}
    </p>

    <p class="section__text text">
      В каталоге представлено игр: {{ games.length }}.
    </p>

    <FilterBar
      :filters="filters"
      @reset="resetFilters"
    />

    <p class="filter-result">
      Найдено игр: {{ filteredGames.length }}
    </p>

    <div v-if="filteredGames.length" class="catalog-grid">
      <GameCard
        v-for="game in filteredGames"
        :key="game.id"
        :game="game"
        :quantity="collection.items.find(item => item.id === game.id)?.quantity || 0"
        @add-to-cart="collection.addGame"
        @update-qty="collection.updateQty($event.id, $event.change)"
      />
    </div>

    <div v-else class="empty-state">
      <h3>Игры не найдены</h3>
      <p>Проверьте фильтры или попробуйте обновить страницу.</p>
      <button
        class="button button_secondary"
        @click="resetFilters"
      >
        Сбросить фильтры
      </button>
    </div>
  </section>
</template>
