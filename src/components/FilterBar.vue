<script setup>
const props = defineProps({ filters: { type: Object, required: true } });
const emit = defineEmits(["reset"]);
const playerCounts = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
</script>

<template>
  <div class="filter-panel">
    <div class="filter-panel__field">
      <label class="form-field__label" for="game-search">Название игры</label>
      <input id="game-search" v-model.trim="props.filters.search" class="form-field__control" type="search" placeholder="Например, Диксит">
    </div>
    <div class="filter-panel__field">
      <label class="form-field__label" for="players-filter">Число игроков</label>
      <select id="players-filter" v-model.number="props.filters.players" class="form-field__control">
        <option :value="0">Любое количество</option>
        <option v-for="count in playerCounts" :key="count" :value="count">{{ count }}</option>
      </select>
    </div>
    <div class="filter-panel__field">
      <label class="form-field__label" for="sort-filter">Сортировка</label>
      <select id="sort-filter" v-model="props.filters.sort" class="form-field__control">
        <option value="price-asc">Сначала дешевле</option>
        <option value="price-desc">Сначала дороже</option>
        <option value="rating-desc">По рейтингу: выше</option>
        <option value="rating-asc">По рейтингу: ниже</option>
      </select>
    </div>
    <label class="form-check filter-panel__check">
      <input v-model="props.filters.discountOnly" class="form-check__input" type="checkbox">
      <span class="form-check__text">Только товары со скидкой</span>
    </label>
    <button class="button button_secondary button_small" type="button" @click="emit('reset')">Сбросить фильтры</button>
  </div>
</template>
