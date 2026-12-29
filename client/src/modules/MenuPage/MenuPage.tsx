import { useState, useMemo, useRef } from 'react';
import styles from './MenuPage.module.scss';
import { ProductCard } from '../shared/components/ProductCard/ProductCard';
import { Dropdown } from '../shared/components/Dropdown/Dropdown';
import { useSearchParams } from 'react-router-dom';
import { Loader } from '../shared/components/Loader/Loader';
import { ErrorMessage } from '../shared/components/ErrorMessage';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';
import { useLocationsContext } from '@/hooks/useLocationsContext';
import { useProducts } from '@/hooks/useProducts';
import { PageMeta } from '../shared/components/PageMeta/PageMeta';

type SortBy = 'default' | 'price_asc' | 'price_desc' | 'popularity';

const sortOptions = [
  { value: 'default', label: 'За замовчуванням' },
  { value: 'price_asc', label: 'Ціна ↑' },
  { value: 'price_desc', label: 'Ціна ↓' },
  { value: 'popularity', label: 'Популярні' },
];

// Menu page: products with search, filter by group and sorting
export const MenuPage = () => {
  const { products, isLoading, isError } = useProducts();
  const { selectedLocation } = useSelectedLocation();
  const { locations } = useLocationsContext();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('default');
  const searchRef = useRef<HTMLInputElement>(null);

  const [searchParams] = useSearchParams();
  const [activeGroup, setActiveGroup] = useState(searchParams.get('group') || 'Все');

  const groups = useMemo(() => {
    const unique = [...new Set(products.map((p) => p.group))];
    return ['Все', ...unique];
  }, [products]);

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.available)
      .filter((p) => {
        if (!selectedLocation) return true;
        const location = locations.find((loc) => loc.id === selectedLocation);
        return location?.availableProducts.includes(p.id) ?? true;
      })
      .filter((p) => activeGroup === 'Все' || p.group === activeGroup)
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'popularity') return b.popularity - a.popularity;
        return 0;
      });
  }, [products, selectedLocation, locations, activeGroup, search, sortBy]);

  const pageMeta = (
    <PageMeta
      title="Меню"
      description="Меню грузинської випічки з цінами: хачапурі по-аджарськи, мегрулі, піца, слойки, соуси та напої."
      path="/menu"
    />
  );

  if (isLoading)
    return (
      <>
        {pageMeta}
        <Loader />
      </>
    );
  if (isError)
    return (
      <>
        {pageMeta}
        <ErrorMessage />
      </>
    );

  return (
    <div className={styles.page}>
      {pageMeta}

      <h1 className="visually-hidden">Меню</h1>

      <div className={styles.controls}>
        <div className={styles.searchWrapper}>
          <input
            ref={searchRef}
            className={styles.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук страви..."
          />

          {/* Show the clear button only when there is text */}
          {search && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setSearch('');
                searchRef.current?.focus();
              }}
              aria-label="Очистити пошук"
            >
              <img src="/images/Icons/Close.svg" alt="" />
            </button>
          )}
        </div>
        <Dropdown
          options={sortOptions}
          value={sortBy}
          onChange={(val) => setSortBy(val as SortBy)}
        />
      </div>

      <div className={styles.filters}>
        {groups.map((group) => (
          <button
            key={group}
            className={`${styles.filterBtn} ${activeGroup === group ? styles.filterBtn_active : ''}`}
            onClick={() => setActiveGroup(group)}
          >
            {group}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className={styles.main}>
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Нічого не знайдено{search && ` за запитом «${search}»`}</p>
          <button
            className={styles.resetBtn}
            onClick={() => {
              setSearch('');
              setActiveGroup('Все');
            }}
          >
            Скинути пошук
          </button>
        </div>
      )}
    </div>
  );
};
