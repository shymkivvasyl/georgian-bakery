import { BannerSlider } from '../shared/components/Banner';
import { LocationsModal } from '../shared/components/LocationsModal';
import { useState, useMemo } from 'react';
import styles from './HomePage.module.scss';
import { ProductsSlider } from '../shared/components/ProductsSliders/ProductsSlider';
import { Loader } from '../shared/components/Loader/Loader';
import { CategoryCard } from '../shared/components/CategoryCard/CategoryCard';
import { useProducts } from '@/hooks/useProducts';
import { useLocationsContext } from '@/hooks/useLocationsContext';
import { PageMeta } from '../shared/components/PageMeta/PageMeta';
import { ErrorMessage } from '../shared/components/ErrorMessage';

const CATEGORY_IMAGES: Record<string, string> = {
  основне: '/images/categories/osnovne.webp',
  солодке: '/images/categories/solodke.webp',
  супи: '/images/categories/supy.webp',
  напої: '/images/categories/napoi.webp',
  додатки: '/images/categories/dodatky.webp',
};

// Home page: banner, categories, popular products and bakeries
export const HomePage = () => {
  const { products, isLoading, isError } = useProducts();
  const {
    locations,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useLocationsContext();

  const categories = useMemo(() => {
    const unique = [...new Set(products.map((p) => p.group))].filter(Boolean);
    return unique.map((group) => {
      const firstProduct = products.find((p) => p.group === group && p.imageUrl && p.available);
      return {
        label: group.charAt(0).toUpperCase() + group.slice(1),
        group,
        img: CATEGORY_IMAGES[group] || firstProduct?.imageUrl || '/images/placeholder.webp',
      };
    });
  }, [products]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const top5 = useMemo(() => {
    return [...products]
      .filter((p) => p.available)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 5);
  }, [products]);

  const pageMeta = (
    <PageMeta
      title="Грузинська Випічка — хачапурі, піца та слойки"
      description="Свіжа грузинська випічка щодня: хачапурі по-аджарськи, мегрулі, піца, слойки та напої. Багато точок по Україні — замовляйте на самовивіз."
      path="/"
    />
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

      {/* Банер */}
      <section className={styles.banner}>
        <BannerSlider />
      </section>

      {/* Main page heading (h1): brand name + what we sell */}
      <section className={styles.intro}>
        <h1 className={styles.introTitle}>
          <span className={styles.introBrand}>Грузинська Випічка</span>
          <span className={styles.introSubtitle}>Хачапурі, піца та слойки — свіжі щодня</span>
        </h1>
      </section>

      {/* Про нас */}
      <section className={styles.about}>
        <div className={styles.aboutInner}>
          <div className={styles.aboutContent}>
            <h2 className={styles.sectionTitle}>Про нас</h2>
            <div className={styles.aboutText}>
              <p>
                <strong>Грузинська випічка —</strong> це більше ніж їжа, це частина культурної
                ідентичності Грузії, що формувалася століттями на перехресті торгових шляхів між
                Європою та Азією.
              </p>
              <p>
                <strong>Хачапурі —</strong> найвідоміша грузинська страва — має понад 10
                регіональних варіацій. Найзнаменитіша хачапурі по-аджарськи у формі човника із сиром
                всередині та яйцем зверху символізує Чорне море і сонце, що сходить над ним.
              </p>
              <p>
                Грузинська випічка традиційно готується з сулугуні — унікального розсільного сиру,
                який тягнеться як моцарела, але має особливий кисломолочний смак. Наша місія —
                подарувати вам смак справжньої Грузії поруч з домом.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Топ 5 */}
      <section className={styles.top}>
        {isLoading ? <Loader /> : <ProductsSlider title="Топ страви" products={top5} />}
      </section>

      {/* Категорії */}
      <section className={styles.categories}>
        <div className={styles.categoriesInner}>
          <h2 className={styles.sectionTitle}>Категорії</h2>
          {isLoading ? (
            <Loader />
          ) : (
            <div className={styles.categoriesGrid}>
              {categories.map((cat) => (
                <CategoryCard key={cat.group} cat={cat} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Локації */}
      <section className={styles.locations}>
        <h2 className={styles.sectionTitle}>Де нас знайти</h2>
        {!isLocationsError && (
          <p className={styles.locationsText}>
            {isLocationsLoading
              ? 'Завантаження локацій...'
              : `${locations.length} точок по всій Україні`}
          </p>
        )}
        <button className={styles.locationsBtn} onClick={() => setIsModalOpen(true)}>
          Переглянути локації
        </button>
        {isModalOpen && <LocationsModal onClose={() => setIsModalOpen(false)} />}
      </section>
    </div>
  );
};
