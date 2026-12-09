/** All money is stored in paise (1/100 INR) as integers to avoid floating-point drift. */
export type Paise = number;

export type Category = 'tea' | 'snacks' | 'gear';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: Paise;
  category: Category;
  /** Max units a customer can buy in one order. */
  stock: number;
  /** Decorative swatch used for the product tile. */
  swatch: string;
  emoji: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export type Catalog = Record<string, Product>;

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
}

export interface DeliveryWindow {
  id: string;
  label: string;
  surcharge: Paise;
  available: boolean;
}

export interface DeliveryDay {
  date: string; // YYYY-MM-DD
  label: string;
  windows: DeliveryWindow[];
}

export interface SelectedSlot {
  date: string;
  windowId: string;
}
