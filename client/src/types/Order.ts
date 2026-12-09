type NewOrderItem = {
  productId: number,
  variantId?: number,
  quantity: number,
}

type Customer = {
  name: string,
  phone: string,
}

export type NewOrder = {
  locationId: number,
  pickupAt: Date,
  customer: Customer,
  items: NewOrderItem[];
  comment?: string;
}