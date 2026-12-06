export type CategoryName =
  | 'Tiffins'
  | 'Dosas'
  | 'Idly & Vada'
  | 'Uttappam'
  | 'Andhra Specialities'
  | 'Pulavs'
  | 'Biryanis'
  | 'Beverages';

export type PortionType = 'SINGLE' | 'DOUBLE' | 'FAMILY';

export type DietaryType = 'VEG' | 'NON_VEG';

export type OrderStatus =
  | 'Order Received'
  | 'Preparing'
  | 'Ready to Serve'
  | 'Served'
  | 'Completed';

export type PaymentStatus =
  | 'Unpaid'
  | 'Pending Verification'
  | 'Verified & Paid'
  | 'Verification Failed';

export interface FoodPortionPrices {
  SINGLE: number | null;
  DOUBLE: number | null;
  FAMILY: number | null;
}

export interface NutritionFacts {
  caloriesKcal: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  sugarGrams: number;
}

export interface FoodItem {
  id: string;
  name: string;
  tagline: string;
  category: CategoryName;
  secondaryCategories?: CategoryName[];
  description: string;
  components: string[];
  ingredients: string[];
  ingredientsNote: string;
  nutrition: NutritionFacts;
  nutritionNote: string;
  prices: FoodPortionPrices;
  prepTimeMinutes: number;
  dietary: DietaryType;
  available: boolean;
  isPopular: boolean;
  isTodaySpecial: boolean;
  imageUrl: string;
}

export interface CartItem {
  cartKey: string;
  foodId: string;
  foodName: string;
  portion: PortionType;
  unitPrice: number;
  quantity: number;
  prepTimeMinutes: number;
  dietary: DietaryType;
  imageUrl: string;
}

export interface OrderLineItem {
  foodId: string;
  foodName: string;
  portion: PortionType;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrder {
  orderId: string;
  tableCode: string;
  items: OrderLineItem[];
  totalAmount: number;
  estimatedPrepMinutes: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  customerNotes?: string;
  customerUtr?: string;
  customerReportedAmount?: number;
  verifiedAmount?: number;
  paymentVerifiedAt?: string;
  paymentMismatchReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantTable {
  id: string;
  tableNumber: number;
  tableCode: string;
  seatingCapacity: number;
  active: boolean;
}

export interface RestaurantSettings {
  restaurantName: string;
  outletName: string;
  address: string;
  contactNumber: string;
  openingHours: string;
  upiInstructions: string;
  upiQrImageUrl: string | null;
  upiVpa?: string;
  upiMerchantName?: string;
  logoImageUrl: string | null;
  paymentGatewayReady: boolean;
}

export interface AdminStats {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  popularDishes: Array<{ foodName: string; totalQuantity: number; revenue: number }>;
}
