<script setup>
import { reactive, computed } from "vue";

const props = defineProps({
  total: { type: Number, required: true },
  promoDiscount: { type: Number, required: true }
});
const emit = defineEmits(["apply-promo", "submit-order"]);
const form = reactive({ name: "", email: "", promo: "" });
const submitted = reactive({ name: false, email: false });
const nameError = computed(() => submitted.name && form.name.trim().length < 2);
const emailError = computed(() => submitted.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()));
const canSubmit = computed(() => form.name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()));

function submitForm() {
  submitted.name = true;
  submitted.email = true;
  if (!canSubmit.value) return;
  emit("submit-order", { name: form.name.trim(), email: form.email.trim() });
}
function applyPromo() {
  emit("apply-promo", form.promo.trim().toUpperCase());
}
</script>

<template>
  <form class="order-form checkout-form" novalidate @submit.prevent="submitForm">
    <div class="order-form__field">
      <label class="form-field__label" for="customer-name">Ваше имя</label>
      <input id="customer-name" v-model.trim="form.name" class="form-field__control" type="text" autocomplete="name">
      <p v-if="nameError" class="form-error">Укажите имя (не менее двух символов).</p>
    </div>
    <div class="order-form__field">
      <label class="form-field__label" for="customer-email">Электронная почта</label>
      <input id="customer-email" v-model.trim="form.email" class="form-field__control" type="email" autocomplete="email">
      <p v-if="emailError" class="form-error">Введите корректный адрес электронной почты.</p>
    </div>
    <div class="order-form__field form-field_wide">
      <label class="form-field__label" for="promo-code">Промокод</label>
      <div class="promo-row">
        <input id="promo-code" v-model.trim="form.promo" class="form-field__control" type="text" placeholder="Например, IGROMIR10">
        <button class="button button_secondary" type="button" @click="applyPromo">Применить</button>
      </div>
      <p class="form-hint">Для проверки предусмотрен учебный промокод IGROMIR10 (скидка 10%).</p>
      <p class="form-hint">Скидка по промокоду: {{ promoDiscount.toLocaleString("ru-RU") }} ₽</p>
    </div>
    <div class="form-field_wide checkout-form__summary">
      <strong>Итого к оплате: {{ total.toLocaleString("ru-RU") }} ₽</strong>
    </div>
    <div class="form-field_wide">
      <button class="button button_primary" type="submit">Оформить заказ</button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.form-error { margin: 5px 0 0; color: #a32d2d; font-size: .86rem; }
.form-hint { margin: 6px 0 0; color: #65766b; font-size: .86rem; }
.promo-row { display: flex; flex-wrap: wrap; gap: 8px; }
.promo-row .form-field__control { flex: 1 1 180px; }
.checkout-form__summary { padding: 13px; border-radius: 10px; background: #edf4ed; color: #245b46; }
</style>
