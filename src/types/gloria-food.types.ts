// Gloria Food API Types
export interface GloriaFoodConfig {
  apiKey: string;
  baseUrl: string;
  timeout?: number;
}

export interface GloriaFoodOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customer: Customer;
  restaurant: Restaurant;
  items: OrderItem[];
  delivery: DeliveryInfo;
  payment: PaymentInfo;
  total: OrderTotal;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: Address;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface Restaurant {
  id: string;
  name: string;
  address: Address;
  phone: string;
  email: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
  category: string;
  modifications?: string[];
  notes?: string;
}

export interface DeliveryInfo {
  type: 'delivery' | 'pickup';
  address: Address;
  estimatedTime: number; // in minutes
  instructions?: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
}

export interface PaymentInfo {
  method: 'cash' | 'card' | 'online';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  transactionId?: string;
  amount: number;
}

export interface OrderTotal {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  total: number;
  currency: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  PICKED_UP = 'picked_up',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}

export interface GloriaFoodApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface OrderFilters {
  status?: OrderStatus;
  restaurantId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface DeliveryOrderUpdate {
  orderId: string;
  status: OrderStatus;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  estimatedDeliveryTime?: string;
  notes?: string;
}
