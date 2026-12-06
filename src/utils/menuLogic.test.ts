import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrIncrementCart,
  buildUpiDeepLink,
  calculateCartItemCount,
  calculateCartTotal,
  computeAdminStats,
  estimateOrderPrepMinutes,
  filterFoodItems,
  formatINR,
  generateUniqueOrderId,
  getDishStageTheme,
  isExactPaymentAmountMatch,
  normalizeTableCode,
  scaleNutritionForPortion,
  updateCartQuantity,
  validateUtrReference,
  verifyOrderBillMatchesItems,
} from './menuLogic';
import { FOOD_CATEGORIES, INITIAL_MENU_ITEMS, INITIAL_ORDERS } from '../data/seedMenu';
import type { CartItem, CustomerOrder } from '../types/restaurant';

test('normalizeTableCode standardizes QR query variants cleanly', () => {
  assert.equal(normalizeTableCode('5'), 'T-05');
  assert.equal(normalizeTableCode('05'), 'T-05');
  assert.equal(normalizeTableCode('T-05'), 'T-05');
  assert.equal(normalizeTableCode('t12'), 'T-12');
  assert.equal(normalizeTableCode('invalid'), null);
  assert.equal(normalizeTableCode('0'), null);
  assert.equal(normalizeTableCode(null), null);
});

test('verified Chintal menu preserves decimal prices without float drift', () => {
  const masalaDosa = INITIAL_MENU_ITEMS.find((i) => i.id === 'masala-dosa');
  const gheeKaramIdly = INITIAL_MENU_ITEMS.find((i) => i.id === 'ghee-karam-idly');
  assert.ok(masalaDosa && gheeKaramIdly);
  assert.equal(masalaDosa.prices.SINGLE, 81.6);
  assert.equal(masalaDosa.prices.DOUBLE, null);
  assert.equal(masalaDosa.prices.FAMILY, null);

  let cart: CartItem[] = [];
  cart = addOrIncrementCart(cart, masalaDosa, 'SINGLE', 3);
  cart = addOrIncrementCart(cart, gheeKaramIdly, 'SINGLE', 2);

  // 81.60 * 3 + 88.40 * 2 = 244.80 + 176.80 = 421.60
  assert.equal(calculateCartTotal(cart), 421.6);
  assert.equal(calculateCartItemCount(cart), 5);
});

test('unpriced dishes and unconfigured portions cannot be added to cart', () => {
  const nalliBokka = INITIAL_MENU_ITEMS.find((i) => i.id === 'nalli-bokka-biryani');
  const paneerCheese = INITIAL_MENU_ITEMS.find((i) => i.id === 'paneer-cheese-dosa');
  assert.ok(nalliBokka && paneerCheese);

  assert.equal(nalliBokka.prices.SINGLE, null);
  assert.equal(formatINR(nalliBokka.prices.SINGLE), 'Price configurable');

  let cart: CartItem[] = [];
  cart = addOrIncrementCart(cart, nalliBokka, 'SINGLE', 1);
  assert.equal(cart.length, 0);

  // Double pack is not configured on paneerCheese yet
  cart = addOrIncrementCart(cart, paneerCheese, 'DOUBLE', 1);
  assert.equal(cart.length, 0);

  // Single pack IS ₹100
  cart = addOrIncrementCart(cart, paneerCheese, 'SINGLE', 1);
  assert.equal(cart.length, 1);
  assert.equal(calculateCartTotal(cart), 100);
});

test('cart quantity updates remove items at 0', () => {
  const poori = INITIAL_MENU_ITEMS.find((i) => i.id === 'poori');
  assert.ok(poori);
  let cart = addOrIncrementCart([], poori, 'SINGLE', 2);
  assert.equal(cart[0].quantity, 2);
  cart = updateCartQuantity(cart, cart[0].cartKey, 0);
  assert.equal(cart.length, 0);
});

test('filterFoodItems searches across name, ingredients, components, and secondary categories', () => {
  const biryaniResults = filterFoodItems(INITIAL_MENU_ITEMS, 'Biryanis', '');
  assert.ok(biryaniResults.some((i) => i.id === 'nalli-bokka-biryani'));
  assert.ok(biryaniResults.some((i) => i.id === 'family-style-biryanis'));

  const ragiResults = filterFoodItems(INITIAL_MENU_ITEMS, 'All', 'ragi');
  assert.equal(ragiResults.length, 3);

  const salanResults = filterFoodItems(INITIAL_MENU_ITEMS, 'All', 'salan');
  assert.ok(salanResults.some((i) => i.id === 'nalli-bokka-biryani'));
});

test('estimateOrderPrepMinutes scales realistically for multi-item orders', () => {
  assert.equal(estimateOrderPrepMinutes([]), 0);
  assert.equal(estimateOrderPrepMinutes([{ prepTimeMinutes: 10, quantity: 1 }]), 10);
  assert.equal(
    estimateOrderPrepMinutes([
      { prepTimeMinutes: 10, quantity: 2 },
      { prepTimeMinutes: 22, quantity: 1 },
    ]),
    24
  );
});

test('computeAdminStats aggregates orders, revenue, and popular dishes accurately', () => {
  const today = INITIAL_ORDERS[0].createdAt;
  const stats = computeAdminStats(INITIAL_ORDERS, today);
  assert.equal(stats.totalOrders, 2);
  assert.equal(stats.pendingOrders, 1);
  assert.equal(stats.completedOrders, 1);
  assert.equal(stats.totalSales, 498.8);
  assert.equal(stats.popularDishes.length, 4);
  assert.ok(generateUniqueOrderId(INITIAL_ORDERS).startsWith('TA-'));
});

test('all menu items provide food components and nutrition facts scaled by portion and quantity', () => {
  for (const item of INITIAL_MENU_ITEMS) {
    assert.ok(item.components.length >= 2, `${item.id} should list food components`);
    assert.ok(item.nutrition.caloriesKcal > 0);
    assert.ok(item.nutrition.proteinGrams >= 0);
    assert.ok(item.nutrition.carbsGrams >= 0);
    assert.ok(item.nutrition.fatsGrams >= 0);
    assert.ok(item.nutrition.sugarGrams >= 0);
  }

  const paneer = INITIAL_MENU_ITEMS.find((i) => i.id === 'paneer-cheese-dosa')!;
  const single1 = scaleNutritionForPortion(paneer.nutrition, 'SINGLE', 1);
  assert.equal(single1.proteinGrams, 17.5);
  assert.equal(single1.sugarGrams, 3.4);

  const double2 = scaleNutritionForPortion(paneer.nutrition, 'DOUBLE', 2);
  assert.equal(double2.caloriesKcal, paneer.nutrition.caloriesKcal * 4);
  assert.equal(double2.proteinGrams, 70);
  assert.equal(double2.sugarGrams, 13.6);

  for (const cat of FOOD_CATEGORIES) {
    const theme = getDishStageTheme(cat);
    assert.ok(theme.backdropBg.startsWith('#'));
  }
});

test('verifyOrderBillMatchesItems and UPI exact-amount payment validation enforce bill accuracy', () => {
  for (const order of INITIAL_ORDERS) {
    const check = verifyOrderBillMatchesItems(order);
    assert.equal(check.valid, true, `${order.orderId} bill must match line items`);
    assert.equal(check.differencePaise, 0);
  }

  const tamperedOrder: CustomerOrder = {
    ...INITIAL_ORDERS[0],
    totalAmount: 279.0, // does not match 278.80
  };
  const tamperedCheck = verifyOrderBillMatchesItems(tamperedOrder);
  assert.equal(tamperedCheck.valid, false);
  assert.equal(tamperedCheck.computedTotal, 278.8);
  assert.equal(tamperedCheck.differencePaise, 20);

  assert.equal(isExactPaymentAmountMatch(278.8, 278.8), true);
  assert.equal(isExactPaymentAmountMatch(278.8, 278.0), false);
  assert.equal(isExactPaymentAmountMatch(278.8, 278.81), false);

  assert.equal(validateUtrReference('412895632145').valid, true);
  assert.equal(validateUtrReference('123').valid, false);
  assert.equal(validateUtrReference('UTR#99!').valid, false);

  const uri = buildUpiDeepLink('teluguaromas@okicici', 'TELUGU AROMAS', INITIAL_ORDERS[0]);
  assert.ok(uri && uri.includes('pa=teluguaromas%40okicici'));
  assert.ok(uri && uri.includes('am=278.80'));
  assert.equal(buildUpiDeepLink('', 'TELUGU AROMAS', INITIAL_ORDERS[0]), null);
});
