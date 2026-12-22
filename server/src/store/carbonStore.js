import {
  CARBON_FACTORS,
  SUSTAINABILITY_ACTIONS,
  listActions,
  listCategories,
} from '../data/carbonFactors.js';

const categoryStore = new Map(Object.entries(CARBON_FACTORS));
const actionStore = new Map(Object.entries(SUSTAINABILITY_ACTIONS));

export const carbonStore = {
  getCategory(key) {
    return categoryStore.get(key) || null;
  },
  listCategories() {
    return listCategories();
  },
  getAction(key) {
    return actionStore.get(key) || null;
  },
  listActions() {
    return listActions();
  },
};
