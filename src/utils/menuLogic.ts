import type {
  AdminStats,
  CartItem,
  CategoryName,
  CustomerOrder,
  FoodItem,
  NutritionFacts,
  OrderStatus,
  PortionType,
} from '../types/restaurant';

export const PORTION_LABELS: Record<PortionType, string> = {
  SINGLE: 'Single Pack',
  DOUBLE: 'Double Pack',
  FAMILY: 'Family Pack',
};

export const PORTION_NUTRITION_MULTIPLIER: Record<PortionType, number> = {
  SINGLE: 1,
  DOUBLE: 2,
  FAMILY: 4,
};

export interface DishStageTheme {
  backdropBg: string;
  textPrimary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  orbRing: string;
  isLightBackdrop: boolean;
}

export function getDishStageTheme(category: CategoryName): DishStageTheme {
  switch (category) {
    case 'Dosas':
      // Bold vibrant crimson inspired by the reel's opening red aesthetic
      return {
        backdropBg: '#8B1E14',
        textPrimary: '#FFFFFF',
        textMuted: '#FDE8DF',
        accentBg: '#D4A64A',
        accentText: '#2A1812',
        orbRing: 'rgba(212, 166, 74, 0.35)',
        isLightBackdrop: false,
      };
    case 'Idly & Vada':
      // Warm golden turmeric yellow inspired by the reel's yellow noodle frame
      return {
        backdropBg: '#E6B94C',
        textPrimary: '#2A1A14',
        textMuted: '#4A3126',
        accentBg: '#641E16',
        accentText: '#FFFFFF',
        orbRing: 'rgba(100, 30, 22, 0.22)',
        isLightBackdrop: true,
      };
    case 'Uttappam':
      // Soft rose tamarind blush inspired by the reel's pink bao frame
      return {
        backdropBg: '#F2B8BD',
        textPrimary: '#2E1B18',
        textMuted: '#533530',
        accentBg: '#641E16',
        accentText: '#FFFFFF',
        orbRing: 'rgba(100, 30, 22, 0.2)',
        isLightBackdrop: true,
      };
    case 'Tiffins':
      // Spiced terracotta orange-red
      return {
        backdropBg: '#A63A1E',
        textPrimary: '#FFFFFF',
        textMuted: '#FCEAE3',
        accentBg: '#F7D070',
        accentText: '#2A1812',
        orbRing: 'rgba(247, 208, 112, 0.32)',
        isLightBackdrop: false,
      };
    case 'Andhra Specialities':
      // Signature Telugu Aromas Deep Maroon
      return {
        backdropBg: '#641E16',
        textPrimary: '#FFFFFF',
        textMuted: '#F8E7DC',
        accentBg: '#D4A64A',
        accentText: '#2A1812',
        orbRing: 'rgba(212, 166, 74, 0.38)',
        isLightBackdrop: false,
      };
    case 'Pulavs':
      // Curry leaf emerald green
      return {
        backdropBg: '#224934',
        textPrimary: '#FFFFFF',
        textMuted: '#E0EFE6',
        accentBg: '#E6B94C',
        accentText: '#1D2B22',
        orbRing: 'rgba(230, 185, 76, 0.32)',
        isLightBackdrop: false,
      };
    case 'Biryanis':
      // Smoked handi charcoal maroon
      return {
        backdropBg: '#3A1916',
        textPrimary: '#FFFFFF',
        textMuted: '#F4E2D8',
        accentBg: '#E6B94C',
        accentText: '#2A1812',
        orbRing: 'rgba(230, 185, 76, 0.35)',
        isLightBackdrop: false,
      };
    case 'Beverages':
      // Roasted filter coffee espresso brown
      return {
        backdropBg: '#4A2B1D',
        textPrimary: '#FFF8ED',
        textMuted: '#EAD8C8',
        accentBg: '#E3B448',
        accentText: '#2A1812',
        orbRing: 'rgba(227, 180, 72, 0.32)',
        isLightBackdrop: false,
      };
  }
}

export function scaleNutritionForPortion(
  nutrition: NutritionFacts,
  portion: PortionType,
  quantity = 1
): NutritionFacts {
  const safeQty = Math.max(1, quantity);
  const multiplier = PORTION_NUTRITION_MULTIPLIER[portion] * safeQty;
  const round1 = (val: number) => Math.round(val * multiplier * 10) / 10;
  return {
    caloriesKcal: Math.round(nutrition.caloriesKcal * multiplier),
    proteinGrams: round1(nutrition.proteinGrams),
    carbsGrams: round1(nutrition.carbsGrams),
    fatsGrams: round1(nutrition.fatsGrams),
    sugarGrams: round1(nutrition.sugarGrams),
  };
}

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Order Received',
  'Preparing',
  'Ready to Serve',
  'Served',
  'Completed',
];

/**
 * Normalizes any QR query value (?table=5, ?table=05, ?table=T-05, ?table=t5)
 * into canonical format "T-05". Returns null if empty or invalid.
 */
export function normalizeTableCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase();
  const match = cleaned.match(/^(?:T-?)?(\d{1,3})$/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  return `T-${String(num).padStart(2, '0')}`;
}

/**
 * Converts rupees to integer paise to prevent floating-point drift.
 */
export function toPaise(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Converts integer paise back to rounded 2-decimal rupees.
 */
export function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Price configurable';
  }
  const fixed = amount.toFixed(2);
  const display = fixed.endsWith('.00') ? fixed.slice(0, -3) : fixed;
  return `₹${display}`;
}

export function getPortionPrice(item: FoodItem, portion: PortionType): number | null {
  return item.prices[portion];
}

export function getFirstAvailablePortion(item: FoodItem): PortionType | null {
  const order: PortionType[] = ['SINGLE', 'DOUBLE', 'FAMILY'];
  for (const portion of order) {
    if (item.prices[portion] !== null) {
      return portion;
    }
  }
  return null;
}

export function getStartingPrice(item: FoodItem): number | null {
  const values = (['SINGLE', 'DOUBLE', 'FAMILY'] as PortionType[])
    .map((p) => item.prices[p])
    .filter((v): v is number => v !== null && v >= 0);
  if (values.length === 0) return null;
  return Math.min(...values);
}

export function calculateCartTotal(cart: CartItem[]): number {
  const totalPaise = cart.reduce(
    (sum, item) => sum + toPaise(item.unitPrice) * item.quantity,
    0
  );
  return fromPaise(totalPaise);
}

export function calculateCartItemCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Estimates combined kitchen prep time for a multi-item order.
 * Uses the slowest dish as baseline + 2 mins per additional distinct dish (capped at +15 mins).
 */
export function estimateOrderPrepMinutes(items: Array<{ prepTimeMinutes: number; quantity: number }>): number {
  if (items.length === 0) return 0;
  const maxDishPrep = Math.max(...items.map((i) => i.prepTimeMinutes));
  const extraDishBuffer = Math.min(15, Math.max(0, items.length - 1) * 2);
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const volumeBuffer = totalQty > 4 ? Math.min(10, Math.floor((totalQty - 4) * 1.5)) : 0;
  return maxDishPrep + extraDishBuffer + volumeBuffer;
}

export function filterFoodItems(
  items: FoodItem[],
  category: CategoryName | 'All',
  searchQuery: string,
  dietaryFilter: 'ALL' | 'VEG' | 'NON_VEG' = 'ALL'
): FoodItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory =
      category === 'All' ||
      item.category === category ||
      Boolean(item.secondaryCategories?.includes(category));
    if (!matchesCategory) return false;

    if (dietaryFilter !== 'ALL' && item.dietary !== dietaryFilter) return false;

    if (!q) return true;
    const inName = item.name.toLowerCase().includes(q);
    const inTagline = item.tagline.toLowerCase().includes(q);
    const inDesc = item.description.toLowerCase().includes(q);
    const inIngredients = item.ingredients.some((ing) => ing.toLowerCase().includes(q));
    const inComponents = item.components.some((comp) => comp.toLowerCase().includes(q));
    const inCategory = item.category.toLowerCase().includes(q);
    return inName || inTagline || inDesc || inIngredients || inComponents || inCategory;
  });
}

export function addOrIncrementCart(
  cart: CartItem[],
  item: FoodItem,
  portion: PortionType,
  quantityDelta = 1
): CartItem[] {
  const price = getPortionPrice(item, portion);
  if (!item.available || price === null || quantityDelta <= 0) {
    return cart;
  }
  const cartKey = `${item.id}::${portion}`;
  const existing = cart.find((c) => c.cartKey === cartKey);
  if (existing) {
    return cart.map((c) =>
      c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantityDelta, unitPrice: price } : c
    );
  }
  return [
    ...cart,
    {
      cartKey,
      foodId: item.id,
      foodName: item.name,
      portion,
      unitPrice: price,
      quantity: quantityDelta,
      prepTimeMinutes: item.prepTimeMinutes,
      dietary: item.dietary,
      imageUrl: item.imageUrl,
    },
  ];
}

export function updateCartQuantity(cart: CartItem[], cartKey: string, nextQuantity: number): CartItem[] {
  if (nextQuantity <= 0) {
    return cart.filter((c) => c.cartKey !== cartKey);
  }
  return cart.map((c) => (c.cartKey === cartKey ? { ...c, quantity: nextQuantity } : c));
}

export function computeAdminStats(orders: CustomerOrder[], referenceDateIso?: string): AdminStats {
  const todayStr = (referenceDateIso ?? new Date().toISOString()).slice(0, 10);
  let todayOrders = 0;
  let pendingOrders = 0;
  let completedOrders = 0;
  let totalSalesPaise = 0;

  const dishTotals = new Map<string, { totalQuantity: number; revenuePaise: number }>();

  for (const order of orders) {
    if (order.createdAt.slice(0, 10) === todayStr) {
      todayOrders += 1;
    }
    if (order.status === 'Completed') {
      completedOrders += 1;
    } else {
      pendingOrders += 1;
    }
    totalSalesPaise += toPaise(order.totalAmount);

    for (const line of order.items) {
      const current = dishTotals.get(line.foodName) ?? { totalQuantity: 0, revenuePaise: 0 };
      current.totalQuantity += line.quantity;
      current.revenuePaise += toPaise(line.lineTotal);
      dishTotals.set(line.foodName, current);
    }
  }

  const popularDishes = Array.from(dishTotals.entries())
    .map(([foodName, val]) => ({
      foodName,
      totalQuantity: val.totalQuantity,
      revenue: fromPaise(val.revenuePaise),
    }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 5);

  return {
    totalOrders: orders.length,
    todayOrders,
    pendingOrders,
    completedOrders,
    totalSales: fromPaise(totalSalesPaise),
    popularDishes,
  };
}

export function generateUniqueOrderId(existingOrders: CustomerOrder[]): string {
  const prefix = 'TA';
  const existing = new Set(existingOrders.map((o) => o.orderId));
  let seq = 1001 + existingOrders.length;
  while (existing.has(`${prefix}-${seq}`)) {
    seq += 1;
  }
  return `${prefix}-${seq}`;
}

export interface BillVerificationResult {
  valid: boolean;
  computedTotal: number;
  differencePaise: number;
}

/**
 * Verifies in integer paise that every line item's unitPrice * quantity equals its lineTotal
 * and that the sum of lineTotals exactly matches order.totalAmount.
 */
export function verifyOrderBillMatchesItems(order: CustomerOrder): BillVerificationResult {
  if (!order.items || order.items.length === 0) {
    return {
      valid: false,
      computedTotal: 0,
      differencePaise: toPaise(order.totalAmount),
    };
  }
  let computedTotalPaise = 0;
  for (const line of order.items) {
    const expectedLinePaise = toPaise(line.unitPrice) * line.quantity;
    if (toPaise(line.lineTotal) !== expectedLinePaise) {
      computedTotalPaise += expectedLinePaise;
    } else {
      computedTotalPaise += toPaise(line.lineTotal);
    }
  }
  const orderPaise = toPaise(order.totalAmount);
  const differencePaise = Math.abs(orderPaise - computedTotalPaise);
  const everyLineConsistent = order.items.every(
    (line) => toPaise(line.unitPrice) * line.quantity === toPaise(line.lineTotal)
  );
  return {
    valid: everyLineConsistent && differencePaise === 0,
    computedTotal: fromPaise(computedTotalPaise),
    differencePaise,
  };
}

/**
 * Checks whether a customer-submitted or staff-confirmed payment amount
 * matches the order's Final Bill down to the exact paisa.
 */
export function isExactPaymentAmountMatch(
  expectedAmount: number,
  submittedAmount: number
): boolean {
  if (!Number.isFinite(expectedAmount) || !Number.isFinite(submittedAmount)) return false;
  if (expectedAmount <= 0 || submittedAmount <= 0) return false;
  return toPaise(expectedAmount) === toPaise(submittedAmount);
}

/**
 * Validates UPI Transaction Reference / UTR string (6-30 alphanumeric/dash chars).
 */
export function validateUtrReference(utr: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = utr.trim().toUpperCase().replace(/\s+/g, '');
  if (cleaned.length < 6 || cleaned.length > 30) {
    return {
      valid: false,
      cleaned,
      error: 'Enter a valid 6 to 30 character UPI Transaction ID / UTR number.',
    };
  }
  if (!/^[A-Z0-9-]+$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'UPI Transaction ID / UTR can only contain letters, digits, and hyphens.',
    };
  }
  return { valid: true, cleaned };
}

/**
 * Builds an exact-amount UPI payment URI when the restaurant's VPA is configured.
 * Locks `am` to the exact 2-decimal order total so the UPI app pre-fills the exact bill.
 */
export function buildUpiDeepLink(
  vpa: string | undefined,
  merchantName: string,
  order: Pick<CustomerOrder, 'orderId' | 'tableCode' | 'totalAmount'>
): string | null {
  const trimmedVpa = (vpa ?? '').trim();
  if (!trimmedVpa || !trimmedVpa.includes('@')) return null;
  const params = new URLSearchParams({
    pa: trimmedVpa,
    pn: merchantName.trim() || 'TELUGU AROMAS',
    am: order.totalAmount.toFixed(2),
    cu: 'INR',
    tn: `Telugu Aromas ${order.orderId} Table ${order.tableCode}`,
  });
  return `upi://pay?${params.toString()}`;
}
