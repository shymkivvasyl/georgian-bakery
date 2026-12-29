import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from './redux';
import { useProducts } from './useProducts';
import { addToFavorites, removeFromFavorites, clearFavorites } from '@/store/favoritesSlice';
import type { Product } from '@/types';

// Favorites: turns saved ids into full products from the menu and gives add / remove functions
export const useFavorites = () => {
  const dispatch = useAppDispatch();
  // Only ids are saved: [3, 12, 58]
  const storedIds = useAppSelector((state) => state.favorites);
  const { products, isLoading } = useProducts();

  // Build full products from ids, using the current menu (fresh price, name, photo)
  const favoritesItems = useMemo(() => {
    const result: Product[] = [];

    for (const id of storedIds) {
      const product = products.find((p) => p.id === id);

      // Product was removed from the menu - skip it
      if (!product) continue;

      result.push(product);
    }

    return result;
  }, [storedIds, products]);

  return {
    favoritesItems,
    isLoading,
    isInFavorites: (productId: number) => storedIds.includes(productId),
    // Components pass the whole product, Redux keeps only its id
    addToFavorites: (product: Product) => dispatch(addToFavorites(product.id)),
    removeFromFavorites: (productId: number) => dispatch(removeFromFavorites(productId)),
    clearFavorites: () => dispatch(clearFavorites()),
  };
};
