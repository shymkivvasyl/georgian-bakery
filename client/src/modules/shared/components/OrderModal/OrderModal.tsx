import { useState } from 'react';
import { createPortal } from 'react-dom';
import emailjs from '@emailjs/browser';
import { useCart } from '@/hooks/useCart';
import { useLocationsContext } from '@/hooks/useLocationsContext';
import { Dropdown } from '../Dropdown';
import styles from './OrderModal.module.scss';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';
import { getItemPrice } from '@/utils/cart';
import type { NewOrder } from '@/types';
import { createOrder } from '@/utils';
import { getPickupSlots } from '@/utils/order';
import { useSessionStorage } from '@/hooks/useSessionStorage';

type Props = {
  onClose: () => void;
};

// Order form: name, phone, bakery, pickup time; sends the order
export const OrderModal = ({ onClose }: Props) => {
  const { selectedLocation: selectedLocationId } = useSelectedLocation();
  const { locations } = useLocationsContext();

  const initialLocation = locations.find((loc) => loc.id === selectedLocationId);
  const { cartItems, clearCart } = useCart();
  // Saved in sessionStorage: the form keeps them after closing or reloading (while the tab is open)
  const [name, setName] = useSessionStorage('order-name', '');
  const [phone, setPhone] = useSessionStorage('order-phone', '+38');
  const [comment, setComment] = useSessionStorage('order-comment', '');
  const [location, setLocation] = useSessionStorage(
    'order-location',
    initialLocation ? `${initialLocation.city} — ${initialLocation.address}` : '',
  );
  const [time, setTime] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState('');
  const [pickupSlots, setPickupSlots] = useState(() => getPickupSlots(new Date()));

  // Phone mask: '380671234567' → '+38 (067) 123 45 67'
  const formatPhone = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(2);
    if (digits.length === 0) return '+38';

    let result = '+38 (';
    result += digits.slice(0, 3);
    if (digits.length > 3) result += ') ' + digits.slice(3, 6);
    if (digits.length > 6) result += ' ' + digits.slice(6, 8);
    if (digits.length > 8) result += ' ' + digits.slice(8, 10);
    return result;
  };

  const locationOptions = locations.map((loc) => ({
    value: `${loc.city} — ${loc.address}`,
    label: `${loc.city} — ${loc.address}`,
  }));

  const total = cartItems.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

  const timeOptions = pickupSlots.map((item) => ({
    value: item,
    label: item,
  }));

  const isClosedToday = pickupSlots.length === 0;

  const orderItems = cartItems
    .map((item) => {
      const name = item.variant ? `${item.product.name} (${item.variant.name})` : item.product.name;
      return `${name}: x${item.quantity}   — ${getItemPrice(item) * item.quantity}₴`;
    })
    .join('\n');

  const selectedLocation = locations.find((loc) => `${loc.city} — ${loc.address}` === location);
  const locationEmail = selectedLocation?.email || 'georgian.bakery.ua@gmail.com';

  // Check the form, save the order on the server, then send an email to the bakery
  const handleSubmit = async () => {
    if (!name || !phone || !location || !time) {
      setError("Заповніть всі обов'язкові поля");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, '');
    // Full Ukrainian number has 12 digits (38 + 10)
    if (phoneDigits.length !== 12) {
      setError('Введіть повний номер телефону');
      return;
    }

    if (!selectedLocation) {
      setError('Локацію не вибрано. Оберіть локацію самовивозу зі списку.');
      return;
    }

    // The chosen time could pass while the form was open → check it again now
    const freshSlots = getPickupSlots(new Date());

    if (!freshSlots.includes(time)) {
      setError('Цей час вже недоступний. Оберіть інший.');
      setPickupSlots(freshSlots);
      setTime('');

      return;
    }

    const unavailableItems = cartItems.filter(
      (item) => !selectedLocation.availableProducts.includes(item.product.id),
    );

    if (unavailableItems.length > 0) {
      const names = unavailableItems.map((item) => item.product.name).join(', ');
      setError(
        `Немає в наявності на цій точці: ${names}. Оберіть іншу точку або видаліть товар з кошика.`,
      );
      return;
    }

    // "9:15" → ["9", "15"] → [9, 15]
    const [pickupHour, pickupMinute] = time.split(':').map(Number);

    // Today, at the chosen time
    const pickupAt = new Date();
    pickupAt.setHours(pickupHour, pickupMinute, 0, 0);

    const newOrder: NewOrder = {
      locationId: selectedLocation.id,
      pickupAt,
      customer: {
        name,
        phone,
      },
      items: cartItems.map((item) => ({
        productId: item.product.id,
        variantId: item.variant?.id,
        quantity: item.quantity,
      })),
      comment,
    };

    setIsSending(true);
    setError('');

    try {
      await createOrder(newOrder);
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          customer_name: name,
          customer_phone: phone,
          time,
          location,
          order_items: orderItems,
          total,
          comment,
          to_email: locationEmail,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );

      setIsSent(true);
      clearCart();
      // Name, phone and bakery stay for the next order, the comment does not
      setComment('');
    } catch {
      setError('Помилка відправки. Спробуйте ще раз.');
    } finally {
      setIsSending(false);
    }
  };

  // What to show inside the window: success, "closed today" or the form
  const renderContent = () => {
    // Order is sent → thank you message
    if (isSent) {
      return (
        <div className={styles.success}>
          <h2 className={styles.title}>Замовлення прийнято! 🎉</h2>
          <p className={styles.successText}>
            Дякуємо за замовлення! Ми чекаємо на вас за обраною адресою.
          </p>
          <button className={styles.closeBtn} onClick={onClose}>
            Закрити
          </button>
        </div>
      );
    }

    // No pickup slots left today → don't show the form at all
    if (isClosedToday) {
      return (
        <div className={styles.success}>
          <h2 className={styles.title}>Сьогодні вже не приймаємо замовлення</h2>
          <p className={styles.successText}>
            Пекарні працюють з 7:00 до 21:00. Замовити можна завтра з 7:00.
          </p>
          <button className={styles.closeBtn} onClick={onClose}>
            Закрити
          </button>
        </div>
      );
    }

    // Otherwise → the order form
    return (
      <>
        <h2 className={styles.title}>Оформлення замовлення</h2>

        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Ім'я *</label>
            <input
              className={styles.input}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ваше ім'я"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Телефон *</label>
            <input
              className={styles.input}
              // Phone keyboard with numbers on mobile
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                const val = e.target.value;
                if (!val.startsWith('+38')) return;
                setPhone(formatPhone(val));
              }}
              placeholder="+38 (0__) ___ __ __"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Час замовлення *</label>
            <Dropdown options={timeOptions} value={time} onChange={setTime} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Локація самовивозу *</label>
            <Dropdown options={locationOptions} value={location} onChange={setLocation} />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Коментар</label>
            <textarea
              className={styles.textarea}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Побажання до замовлення..."
              rows={3}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.summary}>
            <span className={styles.total}>Сума: {total} ₴</span>
            <button className={styles.submitBtn} onClick={handleSubmit} disabled={isSending}>
              {isSending ? 'Відправляємо...' : 'Замовити'}
            </button>
          </div>
        </div>
      </>
    );
  };

  // The window is the same for all states: dark background, white box, close button
  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose}>
          <img src="/images/Icons/Close.svg" alt="close" />
        </button>

        {renderContent()}
      </div>
    </div>,
    document.body,
  );
};
