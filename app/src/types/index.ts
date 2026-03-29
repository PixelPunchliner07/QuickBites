// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'restaurant_owner' | 'rider' | 'admin';
  avatar?: string;
  addresses: Address[];
  favorites: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Address {
  _id?: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  isDefault: boolean;
}

// Restaurant Types
export interface Restaurant {
  _id: string;
  name: string;
  description?: string;
  cuisine: string[];
  images: {
    cover: string;
    gallery: string[];
    logo?: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  rating: {
    average: number;
    count: number;
  };
  pricing: {
    minOrder: number;
    deliveryFee: number;
    freeDeliveryAbove?: number;
  };
  preparationTime: {
    min: number;
    max: number;
  };
  isActive: boolean;
  isOpen?: boolean;
  status: string;
}

// Food Types
export interface Food {
  _id: string;
  name: string;
  description?: string;
  restaurant: string | Restaurant;
  category: string | Category;
  cuisine: string;
  images: string[];
  price: number;
  discountedPrice?: number;
  discountPercentage?: number;
  finalPrice?: number;
  variants?: Variant[];
  addons?: Addon[];
  dietary: string[];
  ingredients?: string[];
  spiciness: 'mild' | 'medium' | 'hot' | 'extra-hot';
  isAvailable: boolean;
  isPopular: boolean;
  isRecommended: boolean;
  preparationTime: number;
  rating: {
    average: number;
    count: number;
  };
}

export interface Variant {
  name: string;
  price: number;
}

export interface Addon {
  name: string;
  price: number;
}

// Category Types
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image: string;
  icon?: string;
  parent?: string;
  isActive: boolean;
}

// Cart Types
export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  coupon?: {
    code: string;
    discount: number;
    discountType: 'percentage' | 'fixed';
  };
  subtotal: number;
  discountAmount: number;
  total: number;
  itemCount: number;
}

export interface CartItem {
  _id?: string;
  food: Food;
  restaurant: Restaurant;
  quantity: number;
  variant?: Variant;
  addons?: Addon[];
  specialInstructions?: string;
  price: number;
}

// Order Types
export interface Order {
  _id: string;
  orderId: string;
  user: string | User;
  restaurant: string | Restaurant;
  rider?: string | Rider;
  items: OrderItem[];
  pricing: {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    platformFee: number;
    discount: number;
    tip?: number;
    total: number;
  };
  deliveryAddress: Address;
  status: OrderStatus;
  payment: {
    method: 'cod' | 'card' | 'upi' | 'wallet';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    paidAt?: string;
  };
  timeline: TimelineEvent[];
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  deliveryInstructions?: string;
  rating?: {
    food: number;
    delivery: number;
    comment?: string;
    createdAt?: string;
  };
  createdAt: string;
}

export type OrderStatus = 
  | 'placed' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'picked_up' 
  | 'on_the_way' 
  | 'delivered' 
  | 'cancelled' 
  | 'refunded';

export interface OrderItem {
  food: Food;
  name: string;
  image?: string;
  quantity: number;
  price: number;
  variant?: Variant;
  addons?: Addon[];
  specialInstructions?: string;
  subtotal: number;
}

export interface TimelineEvent {
  status: OrderStatus;
  timestamp: string;
  description?: string;
  location?: {
    lat: number;
    lng: number;
  };
}

// Rider Types
export interface Rider {
  _id: string;
  user: string | User;
  vehicle: {
    type: 'bike' | 'scooter' | 'bicycle' | 'car';
    model?: string;
    registrationNumber: string;
    color?: string;
    year?: number;
  };
  currentLocation?: {
    lat: number;
    lng: number;
    updatedAt: string;
  };
  status: 'offline' | 'online' | 'busy' | 'on_break';
  isVerified: boolean;
  rating: {
    average: number;
    count: number;
  };
  stats: {
    totalDeliveries: number;
    totalEarnings: number;
    totalDistance: number;
    totalHours: number;
    cancelledOrders: number;
    onTimeDeliveries: number;
  };
}

// Review Types
export interface Review {
  _id: string;
  user: User;
  restaurant: string;
  order: string;
  food?: string;
  rating: number;
  review?: string;
  photos?: string[];
  likes: string[];
  replies: Reply[];
  isVerified: boolean;
  createdAt: string;
}

export interface Reply {
  user: string | User;
  text: string;
  createdAt: string;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
}

// Dashboard Types
export interface DashboardStats {
  totalUsers: number;
  totalRestaurants: number;
  totalRiders: number;
  totalOrders: number;
  todayOrders: number;
  totalRevenue: number;
  pendingApprovals: number;
}

export interface RestaurantAnalytics {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
  };
  dailyStats: Record<string, { orders: number; revenue: number }>;
  topItems: Array<{ name: string; count: number; revenue: number }>;
}
