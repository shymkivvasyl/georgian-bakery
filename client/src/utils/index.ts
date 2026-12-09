import type { Locations, NewOrder, Product } from '@/types';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export const getMenu = async (): Promise<Product[]> => {
  const response = await fetch(`${API_URL}/api/menu`);

  if (!response.ok) {
    throw new Error(`Failed to fetch menu: ${response.status}`);
  }

  return response.json();
};

export const getLocations = async (): Promise<Locations[]> => {
  const response = await fetch(`${API_URL}/api/locations`);

  if (!response.ok) {
    throw new Error(`Failed to fetch locations: ${response.status}`);
  }

  return response.json();
};

export const createOrder = async (newOrder: NewOrder) => {
  const response = await fetch(`${API_URL}/api/orders`, {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify(newOrder),
  })

  if (!response.ok) {
  throw new Error(`Failed to fetch created order: ${response.status}`);
}

  return response.json();
}
