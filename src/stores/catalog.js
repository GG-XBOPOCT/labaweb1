import { defineStore } from "pinia";
import { getGames } from "../api.js";
import { gamesData } from "../data/games.js";

export const useCatalogStore = defineStore("catalog", {
  state: () => ({
    games: gamesData,
    isLoading: false,
    hasLoaded: false,
    error: ""
  }),
  getters: {
    getById: (state) => (id) => state.games.find((game) => String(game.id) === String(id)),
    popularGames: (state) => state.games.filter((game) => game.isHit).slice(0, 4)
  },
  actions: {
    async loadGames() {
      if (this.hasLoaded || this.isLoading) return;
      this.isLoading = true;
      this.error = "";
      try {
        this.games = await getGames();
        this.hasLoaded = true;
      } catch (error) {
        this.error = `Не удалось обновить каталог с сервера: ${error.message}. Показаны исходные данные.`;
        this.hasLoaded = true;
      } finally {
        this.isLoading = false;
      }
    }
  }
});
