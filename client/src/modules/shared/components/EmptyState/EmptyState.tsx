import { Link } from 'react-router-dom';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import styles from './EmptyState.module.scss';

type Props = {
  message: string;
};

// Message for an empty page (cart, favorites) + link to the menu
export const EmptyState = ({ message }: Props) => {
  return (
    <>
      <ErrorMessage message={message} />
      <div className={styles.empty}>
        <Link to="/menu" className={styles.emptyLink}>
          Перейти до меню
        </Link>
      </div>
    </>
  );
};
