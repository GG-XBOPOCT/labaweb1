<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { getGames } from "./api.js";
import { gamesData } from "./data/games.js";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import ItemList from "./components/ItemList.vue";
import PageSection from "./components/PageSection.vue";
import BaseButton from "./components/BaseButton.vue";
import FilterBar from "./components/FilterBar.vue";
import CheckoutForm from "./components/CheckoutForm.vue";

const games = ref(gamesData);
const cart = ref([]);
const loading = ref(true);
const errorMessage = ref("");
const orderMessage = ref("");
const promoCode = ref("");
const isCartOpen = ref(true);
const filters = reactive({
  search: "",
  players: 0,
  discountOnly: false,
  sort: "price-asc"
});

const filteredAndSortedItems = computed(() => {
  let result = games.value.filter((game) => {
    const matchesName = game.title.toLowerCase().includes(filters.search.toLowerCase());
    const matchesPlayers = filters.players === 0 ||
      (game.minPlayers <= filters.players && game.maxPlayers >= filters.players);
    const matchesDiscount = !filters.discountOnly || Number(game.oldPrice) > Number(game.price);
    return matchesName && matchesPlayers && matchesDiscount;
  });

  result = [...result].sort((a, b) => {
    if (filters.sort === "price-asc") return Number(a.price) - Number(b.price);
    if (filters.sort === "price-desc") return Number(b.price) - Number(a.price);
    if (filters.sort === "rating-asc") return Number(a.rating) - Number(b.rating);
    return Number(b.rating) - Number(a.rating);
  });
  return result;
});

const cartCount = computed(() => cart.value.reduce((sum, item) => sum + item.quantity, 0));
const cartSubtotal = computed(() => cart.value.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0));
const cartDiscount = computed(() => cart.value.reduce((sum, item) => {
  const discount = Math.max(0, Number(item.oldPrice) - Number(item.price));
  return sum + discount * item.quantity;
}, 0));
const promoDiscount = computed(() => promoCode.value === "IGROMIR10" ? Math.round(cartSubtotal.value * 0.1) : 0);
const orderTotal = computed(() => Math.max(0, cartSubtotal.value - promoDiscount.value));

function resetFilters() {
  filters.search = "";
  filters.players = 0;
  filters.discountOnly = false;
  filters.sort = "price-asc";
}

function addToCart(game) {
  const found = cart.value.find((item) => item.id === game.id);
  if (found) {
    found.quantity += 1;
  } else {
    cart.value.push({ ...game, quantity: 1 });
  }
  orderMessage.value = "";
}

function updateQuantity({ id, change }) {
  const item = cart.value.find((game) => game.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    cart.value = cart.value.filter((game) => game.id !== id);
  }
}

function removeFromCart(id) {
  cart.value = cart.value.filter((item) => item.id !== id);
}

function applyPromo(code) {
  promoCode.value = code === "IGROMIR10" ? code : "";
  if (code && !promoCode.value) {
    orderMessage.value = "Промокод не найден. Проверьте правильность ввода.";
  } else {
    orderMessage.value = promoCode.value ? "Промокод IGROMIR10 применён." : "Промокод не введён.";
  }
}

function submitOrder(customer) {
  if (cart.value.length === 0) {
    orderMessage.value = "Добавьте хотя бы одну игру в корзину.";
    return;
  }
  orderMessage.value = `Заказ оформлен. Спасибо, ${customer.name}! Сумма заказа: ${orderTotal.value.toLocaleString("ru-RU")} ₽.`;
  cart.value = [];
  promoCode.value = "";
}

onMounted(async () => {
  try {
    const savedCart = localStorage.getItem("igromir-cart");
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      if (Array.isArray(parsedCart)) cart.value = parsedCart;
    }
  } catch {
    cart.value = [];
  }

  try {
    games.value = await getGames();
  } catch (error) {
    errorMessage.value = `Не удалось обновить каталог с сервера: ${error.message}. Показаны исходные данные.`;
  } finally {
    loading.value = false;
  }
});

watch(cart, (newCart) => {
  localStorage.setItem("igromir-cart", JSON.stringify(newCart));
}, { deep: true });
</script>

<template>
  <div class="page">
    <AppHeader />
    <main class="main" id="main-content" tabindex="-1">
      <PageSection id="catalog">
        <template #header>
          <p class="section__eyebrow">Ассортимент</p>
          <h2 class="section__title">Каталог настольных игр</h2>
        </template>
        <p v-if="loading" class="app-status" role="status">Загрузка каталога настольных игр...</p>
        <p v-else-if="errorMessage" class="app-status app-status_error" role="status">{{ errorMessage }}</p>
        <template v-if="!loading">
          <p class="section__text text">В каталоге представлено игр: {{ games.length }}.</p>
          <FilterBar :filters="filters" @reset="resetFilters" />
          <p class="filter-result">Найдено игр: {{ filteredAndSortedItems.length }}</p>
          <ItemList
            :items="filteredAndSortedItems"
            :cart="cart"
            @add-to-cart="addToCart"
            @update-qty="updateQuantity"
          >
            <template #empty-action>
              <button class="button button_secondary" type="button" @click="resetFilters">Сбросить фильтры</button>
            </template>
          </ItemList>
        </template>
        <template #footer>
          <p class="section__text text">Цены указаны в рублях. Процент выгоды рассчитывается по старой и текущей цене.</p>
        </template>
      </PageSection>

      <PageSection id="cart">
        <template #header>
          <p class="section__eyebrow">Покупки</p>
          <h2 class="section__title">Корзина <span class="cart-heading-count">({{ cartCount }})</span></h2>
        </template>
        <button class="button button_secondary button_small" type="button" @click="isCartOpen = !isCartOpen">
          {{ isCartOpen ? "Скрыть корзину" : "Показать корзину" }}
        </button>
        <div v-show="isCartOpen">
          <div v-if="cart.length > 0" class="cart-content">
          <div class="table-wrap">
            <table class="order-table">
              <thead>
                <tr>
                  <th class="order-table__cell order-table__cell_head">Игра</th>
                  <th class="order-table__cell order-table__cell_head">Цена</th>
                  <th class="order-table__cell order-table__cell_head">Количество</th>
                  <th class="order-table__cell order-table__cell_head">Сумма</th>
                  <th class="order-table__cell order-table__cell_head">Действие</th>
                </tr>
              </thead>
              <tbody class="order-table__body">
                <tr v-for="item in cart" :key="item.id" class="order-table__row">
                  <td class="order-table__cell">{{ item.title }}</td>
                  <td class="order-table__cell">{{ item.price.toLocaleString("ru-RU") }} ₽</td>
                  <td class="order-table__cell">
                    <div class="quantity-control">
                      <button class="button button_ghost button_small" type="button" @click="updateQuantity({ id: item.id, change: -1 })">−</button>
                      <strong>{{ item.quantity }}</strong>
                      <button class="button button_ghost button_small" type="button" @click="updateQuantity({ id: item.id, change: 1 })">+</button>
                    </div>
                  </td>
                  <td class="order-table__cell">{{ (item.price * item.quantity).toLocaleString("ru-RU") }} ₽</td>
                  <td class="order-table__cell"><button class="button button_ghost button_small" type="button" @click="removeFromCart(item.id)">Удалить</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <dl class="cart-totals">
            <div><dt>Количество экземпляров:</dt><dd>{{ cartCount }}</dd></div>
            <div><dt>Стоимость товаров:</dt><dd>{{ cartSubtotal.toLocaleString("ru-RU") }} ₽</dd></div>
            <div><dt>Суммарная скидка по акционным позициям:</dt><dd>{{ cartDiscount.toLocaleString("ru-RU") }} ₽</dd></div>
            <div v-if="promoDiscount > 0"><dt>Скидка по промокоду:</dt><dd>−{{ promoDiscount.toLocaleString("ru-RU") }} ₽</dd></div>
            <div class="cart-totals__final"><dt>Итого к оплате:</dt><dd>{{ orderTotal.toLocaleString("ru-RU") }} ₽</dd></div>
          </dl>
        </div>
          <div v-else class="empty-state">
            <p>Корзина пока пуста. Добавьте настольную игру из каталога.</p>
            <BaseButton href="#catalog" variant="secondary">Перейти в каталог</BaseButton>
          </div>
        </div>
      </PageSection>

      <PageSection id="checkout">
        <template #header>
          <p class="section__eyebrow">Оформление</p>
          <h2 class="section__title">Форма заказа</h2>
        </template>
        <CheckoutForm
          :total="orderTotal"
          :promo-discount="promoDiscount"
          @apply-promo="applyPromo"
          @submit-order="submitOrder"
        />
        <p v-if="orderMessage" class="notice checkout-message" role="status">{{ orderMessage }}</p>
      </PageSection>

      <PageSection id="about">
        <template #header>
          <p class="section__eyebrow">О магазине</p>
          <h2 class="section__title">Игры для разных компаний</h2>
        </template>
        <p class="section__text text">«ИгроМир» — учебный интернет-магазин настольных игр. В каталоге собраны игры разных жанров и для разного количества участников.</p>
        <BaseButton href="#catalog" variant="secondary">Вернуться к каталогу</BaseButton>
      </PageSection>
    </main>
    <aside class="page__sidebar sidebar" aria-label="Сводка заказа">
      <section class="sidebar__panel section section_note">
        <h2 class="sidebar__title">Ваша корзина</h2>
        <p class="section__text text">Экземпляров: <strong>{{ cartCount }}</strong></p>
        <p class="sidebar__price">{{ orderTotal.toLocaleString("ru-RU") }} ₽</p>
        <p class="section__text text">Скидка на акционные позиции: {{ cartDiscount.toLocaleString("ru-RU") }} ₽</p>
        <BaseButton href="#cart">Открыть корзину</BaseButton>
      </section>
      <section class="sidebar__panel section">
        <h2 class="sidebar__title">Как выбрать игру</h2>
        <p class="section__text text">Обратите внимание на количество игроков, рейтинг и цену. Фильтры помогут подобрать игру для вашей компании.</p>
        <BaseButton href="#catalog" variant="secondary">Посмотреть каталог</BaseButton>
      </section>
    </aside>
    <AppFooter />
  </div>
</template>
