import { useFavorites } from '@/hooks/useFavorites';
import { ProductCard } from '../shared/components/ProductCard';
import { PageMeta } from '../shared/components/PageMeta/PageMeta';
import { Loader } from '../shared/components/Loader/Loader';
import { EmptyState } from '../shared/components/EmptyState';
import styles from './FavoritesPage.module.scss';

// The page: things that are always there
export const FavoritesPage = () => (
  <>
    <PageMeta title="Улюблене" description="Ваші улюблені товари." path="/favorites" noindex />
    <FavoritesContent />
  </>
);

// The content: one return for each state
const FavoritesContent = () => {
  const { favoritesItems, isLoading } = useFavorites();

  // First: the menu is not loaded yet, so there is nothing to build favorites from
  if (isLoading) return <Loader />;

  if (favoritesItems.length === 0) return <EmptyState message="Улюблених немає" />;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Улюблені</h1>
      <div className={styles.grid}>
        {favoritesItems.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
