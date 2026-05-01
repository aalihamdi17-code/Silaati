export type Language = 'ar' | 'fr' | 'en' | 'dz' | 'es';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'retailer' | 'wholesaler' | 'driver' | 'admin';
  phone: string;
  address: string;
  wilaya: string;
  
  // Wholesaler Specific (تاجر جملة)
  businessName?: string;
  rc?: string; // Commercial Registry
  productCategories?: string[];
  
  // Retailer Specific (تاجر تجزئة)
  shopName?: string;
  commune?: string;
  preferredDeliveryTimes?: string;
  
  // Driver Specific (سائق)
  vehicleType?: string;
  licensePlate?: string;
  currentGPS?: { lat: number; lng: number };

  // Financials
  creditLimit?: number;
  usedCredit?: number;
  walletBalance?: number;
  nif?: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Food' | 'Beverages' | 'Cosmetics' | 'Cleaning' | 'Dairy' | 'Snacks' | string;
  unitPrice: number;
  packPrice: number;
  packSize: number;
  unitWeight: number; // in kg
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  stockCount: number;
  taxRate: 0.09 | 0.19;
  imageUrl: string;
  wholesalerId: string;
  moq: number;
  rating?: number;
  barcode?: string;
  description?: string;
  reviews?: Review[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  retailerId: string;
  retailerName: string;
  retailerPhone: string;
  retailerAddress: string;
  wholesalerId: string;
  wholesalerName: string;
  wholesalerAddress: string;
  driverId?: string;
  items: CartItem[];
  totalAmount: number;
  taxAmount: number;
  shipmentCost: number;
  status: 'pending' | 'accepted' | 'picked_up' | 'delivered' | 'cancelled';
  createdAt: string;
  paymentMethod: 'wallet' | 'credit' | 'cash';
  pickupLocation?: { lat: number; lng: number; address?: string };
  deliveryLocation?: { lat: number; lng: number; address?: string };
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  productId: string;
  retailerId: string;
  reason: string;
  imageUrl?: string;
  status: 'submitted' | 'analyzing' | 'approved' | 'rejected';
  aiCategorization?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  category: 'order' | 'inventory' | 'payment' | 'ai';
  read: boolean;
  createdAt: string;
}

export interface AIRecommendation {
  productId: string;
  reason: string;
  confidence: number;
}
