import styles from './DevNotice.module.scss';

// Top bar: tells visitors that the site is a demo
export const DevNotice = () => (
  <div className={styles.notice} role="status">
    Демо-версія сайту: замовлення не приймаються, а ціни й асортимент можуть відрізнятися від
    актуальних.{' '}
  </div>
);
