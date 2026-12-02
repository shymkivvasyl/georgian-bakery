import { useCart } from '@/hooks/useCart';
import styles from './CartPage.module.scss';
import { CartProduct } from '../shared/components/CartProduct/CartProduct';
import { useState } from 'react';
import { OrderModal } from '../shared/components/OrderModal/OrderModal';
import { getItemKey, getItemPrice } from '@/utils/cart';
import { PageMeta } from '../shared/components/PageMeta/PageMeta';
import { Loader } from '../shared/components/Loader/Loader';
import { EmptyState } from '../shared/components/EmptyState';

// The page: things that are always there
export const CartPage = () => (
  <>
    <PageMeta title="Кошик" description="Ваш кошик замовлення." path="/cart" noindex />
    <CartContent />
  </>
);

// The content: one return for each state
const CartContent = () => {
  const { cartItems, clearCart, isLoading } = useCart();
  const [isOrderOpen, setIsOrderOpen] = useState(false);

  const total = cartItems.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (isLoading) {
    return <Loader />;
  }

  // Keep the modal open after the order is sent (the cart is cleared then)
  if (cartItems.length === 0 && !isOrderOpen) return <EmptyState message="Кошик порожній" />;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Кошик</h1>

      <div className={styles.layout}>
        <div className={styles.items}>
          {cartItems.map((item) => (
            <CartProduct key={getItemKey(item)} item={item} />
          ))}
        </div>

        <div className={styles.summary}>
          <p className={styles.total}>{total} ₴</p>
          <p className={styles.count}>{totalItems} товарів</p>
          <button className={styles.orderBtn} onClick={() => setIsOrderOpen(true)}>
            Замовити
          </button>
          <button className={styles.clearBtn} onClick={clearCart}>
            Очистити кошик
          </button>
        </div>
        {isOrderOpen && <OrderModal onClose={() => setIsOrderOpen(false)} />}
      </div>
    </div>
  );
};
