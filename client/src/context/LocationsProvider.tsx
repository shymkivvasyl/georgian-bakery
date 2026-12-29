import { useLocations } from '@/hooks/useLocations';
import { useEffect, type ReactNode } from 'react';
import { LocationsContext } from './locationsContext';
import { useSelectedLocation } from '@/hooks/useSelectedLocation';

// Loads bakeries once and shares them with the whole app; clears the saved bakery if it no longer exists
export const LocationsProvider = ({ children }: { children: ReactNode }) => {
  const { locations, isLoading, isError } = useLocations();
  const { selectedLocation, setSelectedLocation } = useSelectedLocation();

  useEffect(() => {
    if (isLoading || locations.length === 0 || selectedLocation === null) {
      return;
    }

    if (!locations.some((location) => location.id === selectedLocation)) {
      setSelectedLocation(null);
    }
  }, [isLoading, locations, isError, selectedLocation, setSelectedLocation]);

  return (
    <LocationsContext.Provider value={{ locations, isLoading, isError }}>
      {children}
    </LocationsContext.Provider>
  );
};
