import { useMenu } from '@/hooks/useMenu';
import type { ReactNode } from 'react';
import { ProductsContext } from './productsContext';

// Loads the menu once and shares it with the whole app
export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const { products, isLoading, isError } = useMenu();

  return (
    <ProductsContext.Provider value={{ products, isLoading, isError }}>
      {children}
    </ProductsContext.Provider>
  );
};
