import { LocationsContext } from '@/context/locationsContext';
import { useContext } from 'react';

// Gives bakeries from LocationsProvider; error if used outside of it
export const useLocationsContext = () => {
  const context = useContext(LocationsContext);
  if (!context) throw new Error('useLocationsContext must be used within LocationsProvider');
  return context;
};
