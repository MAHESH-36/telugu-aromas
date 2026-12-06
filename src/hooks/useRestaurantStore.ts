import { useEffect, useState } from 'react';
import {
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_SETTINGS,
  INITIAL_TABLES,
} from '../data/seedMenu';
import type {
  CartItem,
  CustomerOrder,
  FoodItem,
  OrderStatus,
  PaymentStatus,
  PortionType,
  RestaurantSettings,
  RestaurantTable,
} from '../types/restaurant';
import {
  addOrIncrementCart,
  calculateCartTotal,
  estimateOrderPrepMinutes,
  formatINR,
  fromPaise,
  generateUniqueOrderId,
  isExactPaymentAmountMatch,
  normalizeTableCode,
  toPaise,
  updateCartQuantity,
  validateUtrReference,
  verifyOrderBillMatchesItems,
} from '../utils/menuLogic';

const STORAGE_KEYS = {
  MENU: 'ta_menu_items_v1',
  CART: 'ta_cart_v1',
  ORDERS: 'ta_orders_v1',
  TABLES: 'ta_tables_v1',
  SETTINGS: 'ta_settings_v1',
  ACTIVE_TABLE: 'ta_active_table_v1',
  ADMIN_AUTH: 'ta_admin_auth_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const DEFAULT_NUTRITION = {
  caloriesKcal: 350,
  proteinGrams: 9,
  carbsGrams: 50,
  fatsGrams: 12,
  sugarGrams: 3,
};

function hydrateMenuItems(items: FoodItem[]): FoodItem[] {
  const seedById = new Map(INITIAL_MENU_ITEMS.map((item) => [item.id, item]));
  return items.map((item) => {
    const seed = seedById.get(item.id);
    return {
      ...item,
      tagline: item.tagline ?? seed?.tagline ?? 'Freshly prepared Andhra classic.',
      components:
        Array.isArray(item.components) && item.components.length > 0
          ? item.components
          : seed?.components ?? item.ingredients ?? [],
      nutrition: item.nutrition ?? seed?.nutrition ?? DEFAULT_NUTRITION,
      nutritionNote:
        item.nutritionNote ??
        seed?.nutritionNote ??
        'Estimated nutrition per Single Pack serving (editable by restaurant admin)',
    };
  });
}

export function useRestaurantStore() {
  const [menuItems, setMenuItems] = useState<FoodItem[]>(() =>
    hydrateMenuItems(loadJson<FoodItem[]>(STORAGE_KEYS.MENU, INITIAL_MENU_ITEMS))
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadJson<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [orders, setOrders] = useState<CustomerOrder[]>(() =>
    loadJson<CustomerOrder[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [tables, setTables] = useState<RestaurantTable[]>(() =>
    loadJson<RestaurantTable[]>(STORAGE_KEYS.TABLES, INITIAL_TABLES)
  );
  const [settings, setSettings] = useState<RestaurantSettings>(() => ({
    ...INITIAL_SETTINGS,
    ...loadJson<Partial<RestaurantSettings>>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS),
  }));
  const [activeTable, setActiveTable] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeTableCode(params.get('table'));
    if (fromUrl) return fromUrl;
    const saved = loadJson<string | null>(STORAGE_KEYS.ACTIVE_TABLE, null);
    return saved ?? 'T-05';
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.ADMIN_AUTH, false)
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_TABLE, JSON.stringify(activeTable));
  }, [activeTable]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(isAdminAuthenticated));
  }, [isAdminAuthenticated]);

  const selectTable = (tableCode: string) => {
    const normalized = normalizeTableCode(tableCode) ?? 'T-05';
    setActiveTable(normalized);
    const url = new URL(window.location.href);
    url.searchParams.set('table', normalized);
    window.history.replaceState({}, '', url.toString());
  };

  const addToCart = (item: FoodItem, portion: PortionType, quantity = 1) => {
    setCart((prev) => addOrIncrementCart(prev, item, portion, quantity));
  };

  const changeCartQty = (cartKey: string, nextQty: number) => {
    setCart((prev) => updateCartQuantity(prev, cartKey, nextQty));
  };

  const clearCart = () => setCart([]);

  const placeOrder = (customerNotes?: string): CustomerOrder | null => {
    if (cart.length === 0) return null;
    const now = new Date().toISOString();
    const orderId = generateUniqueOrderId(orders);
    const lineItems = cart.map((c) => ({
      foodId: c.foodId,
      foodName: c.foodName,
      portion: c.portion,
      quantity: c.quantity,
      unitPrice: c.unitPrice,
      lineTotal: fromPaise(toPaise(c.unitPrice) * c.quantity),
    }));
    const computedTotalPaise = lineItems.reduce((sum, l) => sum + toPaise(l.lineTotal), 0);
    const cartTotalPaise = toPaise(calculateCartTotal(cart));
    const exactTotal = fromPaise(computedTotalPaise === cartTotalPaise ? cartTotalPaise : computedTotalPaise);

    const newOrder: CustomerOrder = {
      orderId,
      tableCode: activeTable,
      items: lineItems,
      totalAmount: exactTotal,
      estimatedPrepMinutes: estimateOrderPrepMinutes(cart),
      status: 'Order Received',
      paymentStatus: 'Unpaid',
      customerNotes: customerNotes?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status, updatedAt: now } : o))
    );
  };

  const updatePaymentStatus = (orderId: string, paymentStatus: PaymentStatus) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, paymentStatus, updatedAt: now } : o))
    );
  };

  const submitCustomerUpiPayment = (
    orderId: string,
    utrInput: string,
    reportedAmount: number
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.orderId === orderId);
    if (!target) {
      return { ok: false, error: 'Order not found.' };
    }
    const billCheck = verifyOrderBillMatchesItems(target);
    if (!billCheck.valid) {
      return {
        ok: false,
        error: `Order bill mismatch detected (items sum to ${formatINR(billCheck.computedTotal)} vs ${formatINR(target.totalAmount)}). Please contact staff.`,
      };
    }
    const utrCheck = validateUtrReference(utrInput);
    if (!utrCheck.valid) {
      return { ok: false, error: utrCheck.error };
    }
    if (!isExactPaymentAmountMatch(target.totalAmount, reportedAmount)) {
      return {
        ok: false,
        error: `Amount paid (${formatINR(reportedAmount)}) does not match the exact Final Bill (${formatINR(target.totalAmount)}). Please pay the exact bill amount.`,
      };
    }

    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              paymentStatus: 'Pending Verification',
              customerUtr: utrCheck.cleaned,
              customerReportedAmount: fromPaise(toPaise(reportedAmount)),
              paymentMismatchReason: undefined,
              updatedAt: now,
            }
          : o
      )
    );
    return { ok: true };
  };

  const verifyOrderPayment = (
    orderId: string,
    decision: 'VERIFY' | 'REJECT' | 'RESET',
    verifiedAmount?: number,
    reason?: string
  ): { ok: boolean; error?: string } => {
    const target = orders.find((o) => o.orderId === orderId);
    if (!target) {
      return { ok: false, error: 'Order not found.' };
    }
    const now = new Date().toISOString();

    if (decision === 'RESET') {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? {
                ...o,
                paymentStatus: 'Unpaid',
                verifiedAmount: undefined,
                paymentVerifiedAt: undefined,
                paymentMismatchReason: undefined,
                updatedAt: now,
              }
            : o
        )
      );
      return { ok: true };
    }

    if (decision === 'REJECT') {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? {
                ...o,
                paymentStatus: 'Verification Failed',
                verifiedAmount: undefined,
                paymentVerifiedAt: undefined,
                paymentMismatchReason:
                  reason?.trim() ||
                  'Payment not matched in merchant UPI statement or amount differed from Final Bill.',
                updatedAt: now,
              }
            : o
        )
      );
      return { ok: true };
    }

    const billCheck = verifyOrderBillMatchesItems(target);
    if (!billCheck.valid) {
      return {
        ok: false,
        error: `Cannot verify: order items sum to ${formatINR(billCheck.computedTotal)}, which differs from ${formatINR(target.totalAmount)}.`,
      };
    }
    if (
      verifiedAmount === undefined ||
      !isExactPaymentAmountMatch(target.totalAmount, verifiedAmount)
    ) {
      return {
        ok: false,
        error: `Amount mismatch: Received amount (${verifiedAmount !== undefined ? formatINR(verifiedAmount) : 'empty'}) must exactly match Final Bill ${formatINR(target.totalAmount)}.`,
      };
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              paymentStatus: 'Verified & Paid',
              verifiedAmount: fromPaise(toPaise(verifiedAmount)),
              paymentVerifiedAt: now,
              paymentMismatchReason: undefined,
              updatedAt: now,
            }
          : o
      )
    );
    return { ok: true };
  };

  const saveFoodItem = (item: FoodItem) => {
    setMenuItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) => (i.id === item.id ? item : i));
      }
      return [item, ...prev];
    });
  };

  const quickUpdateMenuItem = (
    id: string,
    patch: Partial<
      Pick<
        FoodItem,
        | 'prepTimeMinutes'
        | 'available'
        | 'prices'
        | 'ingredients'
        | 'components'
        | 'isTodaySpecial'
        | 'isPopular'
      >
    >
  ) => {
    setMenuItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...patch } : i))
    );
  };

  const importMenuItems = (items: FoodItem[]) => {
    setMenuItems(hydrateMenuItems(items));
  };

  const resetMenuToSeed = () => {
    setMenuItems(INITIAL_MENU_ITEMS);
  };

  const deleteFoodItem = (id: string) => {
    setMenuItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateFoodPrices = (id: string, prices: FoodItem['prices']) => {
    setMenuItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, prices } : i))
    );
  };

  const addTable = (tableNumber: number, seatingCapacity: number) => {
    const code = `T-${String(tableNumber).padStart(2, '0')}`;
    if (tables.some((t) => t.tableCode === code)) return;
    setTables((prev) => [
      ...prev,
      {
        id: `table-${tableNumber}`,
        tableNumber,
        tableCode: code,
        seatingCapacity,
        active: true,
      },
    ]);
  };

  const loginAdmin = (username: string, password: string): boolean => {
    if (username.trim().toLowerCase() === 'admin' && password === 'TeluguAromas@2026') {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
  };

  return {
    menuItems,
    cart,
    orders,
    tables,
    settings,
    activeTable,
    isAdminAuthenticated,
    selectTable,
    addToCart,
    changeCartQty,
    clearCart,
    placeOrder,
    updateOrderStatus,
    updatePaymentStatus,
    submitCustomerUpiPayment,
    verifyOrderPayment,
    saveFoodItem,
    quickUpdateMenuItem,
    importMenuItems,
    resetMenuToSeed,
    deleteFoodItem,
    updateFoodPrices,
    setSettings,
    addTable,
    loginAdmin,
    logoutAdmin,
  };
}
