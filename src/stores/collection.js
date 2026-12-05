// Единое хранилище пользовательской коллекции для варианта 12.
// По предметной области «ИгроМир» коллекция реализована как корзина.
import { defineStore } from "pinia";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("igromir-cart") || "{}");
    if (Array.isArray(saved)) return { items: saved, promoCode: "" };
    const items = Array.isArray(saved.items) ? saved.items : [];
    return {
      items: items
        .filter((item) => item && item.id !== undefined && Number(item.price) >= 0)
        .map((item) => ({ ...item, quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)) })),
      promoCode: typeof saved.promoCode === "string" && saved.promoCode.toUpperCase() === "IGROMIR10"
        ? "IGROMIR10"
        : ""
    };
  } catch {
    return { items: [], promoCode: "" };
  }
}

export const useCartStore = defineStore("cart", {
  state: () => ({ ...readCart(), lastOrder: null }),
  getters: {
    totalCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    positionsCount: (state) => state.items.length,
    totalPrice: (state) => state.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    saleDiscount: (state) => state.items.reduce((sum, item) =>
      sum + Math.max(0, Number(item.oldPrice || item.price) - Number(item.price)) * item.quantity, 0),
    discountAmount() {
      // saleDiscount учитывается в сравнении с исходной ценой; promoDiscount
      // дополнительно уменьшает уже действующую цену.
      return this.saleDiscount + this.promoDiscount;
    },
    promoDiscount: (state) => state.promoCode === "IGROMIR10"
      ? Math.round(state.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0) * 0.1) : 0,
    totalSum() {
      return Math.max(0, this.totalPrice - this.promoDiscount);
    }
  },
  actions: {
    addGame(game) {
      const found = this.items.find((item) => String(item.id) === String(game.id));
      if (found) found.quantity += 1;
      else this.items.push({ ...game, quantity: 1 });
    },
    updateQty(id, change) {
      const item = this.items.find((game) => String(game.id) === String(id));
      if (!item) return;
      item.quantity += change;
      if (item.quantity <= 0) this.removeGame(id);
    },
    removeGame(id) {
      this.items = this.items.filter((item) => String(item.id) !== String(id));
    },
    applyPromo(code) {
      const normalized = String(code || "").trim().toUpperCase();
      this.promoCode = normalized === "IGROMIR10" ? normalized : "";
      return Boolean(this.promoCode);
    },
    clearCart() {
      this.items = [];
      this.promoCode = "";
    },
    checkout(customer) {
      if (!this.items.length) return null;
      const order = {
        id: Date.now(),
        customer: { ...customer },
        items: this.items.map((item) => ({ ...item })),
        subtotal: this.totalPrice + this.saleDiscount,
        discount: this.discountAmount,
        total: this.totalSum,
        promoCode: this.promoCode,
        createdAt: new Date().toISOString()
      };
      this.lastOrder = order;
      this.clearCart();
      return order;
    }
  }
});
