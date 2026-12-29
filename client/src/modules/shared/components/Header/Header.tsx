import { Link } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import styles from './Header.module.scss';
import { useCart } from '@/hooks/useCart';
import { useFavorites } from '@/hooks/useFavorites';
import { useState } from 'react';
import { MobileMenu } from '../MobileMenu';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';
import { useLocationsContext } from '@/hooks/useLocationsContext';
import { LocationsModal } from '../LocationsModal/LocationsModal';

// Site header: logo, links, chosen bakery, favorites and cart counters, mobile menu
export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { cartItems } = useCart();
  const { favoritesItems } = useFavorites();

  const { selectedLocation } = useSelectedLocation();
  const { locations } = useLocationsContext();
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const currentLocation = locations.find((loc) => loc.id === selectedLocation);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.navLogo}>
            <Link
              to="/"
              className={styles.logo}
              // Click on logo scrolls the page to the top
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <img src="/images/Icons/logo.webp" alt="Logo" className={styles.logoImg} />
              <span className={styles.logoText}>Грузинська Випічка</span>
            </Link>
          </div>
          <nav className={styles.nav}>
            <NavLink
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLink_active : ''}`
              }
              to="/"
            >
              Головна
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLink_active : ''}`
              }
              to="/menu"
            >
              Меню
            </NavLink>
          </nav>
        </div>

        <button className={styles.locationBtn} onClick={() => setIsLocationModalOpen(true)}>
          {currentLocation ? (
            <span className={styles.locationInfo}>
              <img src="/images/Icons/map-pin.svg" alt="location" />
              <span className={styles.locationCity}>{currentLocation.city}</span>
              <span className={styles.locationAddress}>{currentLocation.address}</span>
            </span>
          ) : (
            <span className={styles.locationCity}>Оберіть точку</span>
          )}
        </button>

        {isLocationModalOpen && <LocationsModal onClose={() => setIsLocationModalOpen(false)} />}

        <div className={styles.icons}>
          <NavLink
            to="/favorites"
            className={({ isActive }) => `${styles.icon} ${isActive ? styles.icon_active : ''}`}
          >
            <img src="/images/Icons/Favourites_(Heart_Like).svg" alt="Favourites" />
            {favoritesItems.length > 0 && (
              <span className={styles.count}>{favoritesItems.length}</span>
            )}
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `${styles.icon} ${isActive ? styles.icon_active : ''}`}
          >
            <img src="/images/Icons/cart.svg" alt="cart" />
            {cartItems.length > 0 && <span className={styles.count}>{cartItems.length}</span>}
          </NavLink>
        </div>
        <button className={styles.burgerBtn} onClick={() => setIsMenuOpen(!isMenuOpen)}>
          <img src="/images/Icons/Menu.svg" alt="Menu" />
        </button>
      </header>
      <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
};
