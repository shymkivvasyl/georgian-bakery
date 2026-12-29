import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { readFromLocalStorage } from '@/utils/storage';

// Read favorites from localStorage; keep only ids
const loadFavorites = (): number[] => {
  const items = readFromLocalStorage('favorites');
  if (!Array.isArray(items)) {
    return [];
  }

  // Old format saved whole products, new format saves ids: keep ids, convert old objects to their id;
  const convertedItems = items.map((item) => (typeof item === 'number' ? item : item?.id));
  const validIds = convertedItems.filter((item) => typeof item === 'number');

  return validIds;
};

const initialState: number[] = loadFavorites();

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addToFavorites: (state, action: PayloadAction<number>) => {
      if (!state.includes(action.payload)) {
        state.push(action.payload);
      }
    },
    removeFromFavorites: (state, action: PayloadAction<number>) => {
      return state.filter((item) => item !== action.payload);
    },
    clearFavorites: () => {
      return [];
    },
  },
});

export const { addToFavorites, removeFromFavorites, clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
