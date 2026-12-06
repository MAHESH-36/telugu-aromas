import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  LogOut,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/seedMenu';
import type {
  CategoryName,
  CustomerOrder,
  DietaryType,
  FoodItem,
  OrderStatus,
  RestaurantSettings,
  RestaurantTable,
} from '../types/restaurant';
import {
  computeAdminStats,
  formatINR,
  ORDER_STATUS_SEQUENCE,
  PORTION_LABELS,
  verifyOrderBillMatchesItems,
} from '../utils/menuLogic';

type AdminTab =
  | 'overview'
  | 'food'
  | 'pricing'
  | 'orders'
  | 'payments'
  | 'settings';

interface AdminDashboardProps {
  menuItems: FoodItem[];
  orders: CustomerOrder[];
  tables: RestaurantTable[];
  settings: RestaurantSettings;
  onSaveFood: (item: FoodItem) => void;
  onQuickUpdateFood: (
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
  ) => void;
  onImportMenu: (items: FoodItem[]) => void;
  onResetMenu: () => void;
  onDeleteFood: (id: string) => void;
  onUpdatePrices: (id: string, prices: FoodItem['prices']) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onVerifyOrderPayment: (
    orderId: string,
    decision: 'VERIFY' | 'REJECT' | 'RESET',
    verifiedAmount?: number,
    reason?: string
  ) => { ok: boolean; error?: string };
  onUpdateSettings: (settings: RestaurantSettings) => void;
  onAddTable: (tableNumber: number, seatingCapacity: number) => void;
  onLogout: () => void;
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'food', label: 'Food & Ingredients' },
  { id: 'pricing', label: 'Portion Pricing & Prep' },
  { id: 'orders', label: 'Orders' },
  { id: 'payments', label: 'Payments & UPI QR' },
  { id: 'settings', label: 'Settings & Table QRs' },
];

interface QuickRowDraft {
  prepTime: string;
  single: string;
  double: string;
  family: string;
  ingredientsText: string;
}

export function AdminDashboard({
  menuItems,
  orders,
  tables,
  settings,
  onSaveFood,
  onQuickUpdateFood,
  onImportMenu,
  onResetMenu,
  onDeleteFood,
  onUpdatePrices,
  onUpdateOrderStatus,
  onVerifyOrderPayment,
  onUpdateSettings,
  onAddTable,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const stats = computeAdminStats(orders);

  // Admin menu search/filter
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<CategoryName | 'All'>('All');
  const [expandedIngredientsId, setExpandedIngredientsId] = useState<string | null>(null);
  const [menuBackupStatus, setMenuBackupStatus] = useState<string | null>(null);

  // Food editor modal/form state
  const [editingDish, setEditingDish] = useState<FoodItem | null>(null);
  const [dishFormOpen, setDishFormOpen] = useState(false);

  // Inline drafts (Prices, Prep Time, Ingredients) shared across Food & Pricing tabs
  const [rowDrafts, setRowDrafts] = useState<Record<string, QuickRowDraft>>({});
  const [savedRowId, setSavedRowId] = useState<string | null>(null);

  // Payment verification drafts & errors
  const [verifyAmountDrafts, setVerifyAmountDrafts] = useState<Record<string, string>>({});
  const [rejectReasonDrafts, setRejectReasonDrafts] = useState<Record<string, string>>({});
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
  const [paymentSuccessId, setPaymentSuccessId] = useState<string | null>(null);

  // Table QR previews
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableSeats, setNewTableSeats] = useState('4');

  const filteredAdminMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (menuCatFilter !== 'All' && item.category !== menuCatFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [menuItems, menuSearch, menuCatFilter]);

  // Generate QR codes when on settings tab
  useEffect(() => {
    if (activeTab !== 'settings') return;
    let cancelled = false;
    const origin = window.location.origin;

    Promise.all(
      tables.map(async (t) => {
        const targetUrl = `${origin}/?table=${t.tableCode}`;
        const url = await QRCode.toDataURL(targetUrl, {
          width: 280,
          margin: 2,
          color: { dark: '#33231D', light: '#FFFFFF' },
        });
        return [t.tableCode, url] as const;
      })
    ).then((entries) => {
      if (!cancelled) {
        setQrDataUrls(Object.fromEntries(entries));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeTab, tables]);

  const handleImageFileUpload = (
    file: File | undefined,
    onLoaded: (dataUrl: string) => void
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const getDraft = (item: FoodItem): QuickRowDraft => {
    if (rowDrafts[item.id]) return rowDrafts[item.id];
    return {
      prepTime: String(item.prepTimeMinutes),
      single: item.prices.SINGLE !== null ? String(item.prices.SINGLE) : '',
      double: item.prices.DOUBLE !== null ? String(item.prices.DOUBLE) : '',
      family: item.prices.FAMILY !== null ? String(item.prices.FAMILY) : '',
      ingredientsText: item.ingredients.join(', '),
    };
  };

  const updateDraft = (item: FoodItem, patch: Partial<QuickRowDraft>) => {
    const base = getDraft(item);
    setRowDrafts((prev) => ({
      ...prev,
      [item.id]: { ...base, ...patch },
    }));
  };

  const parsePriceInput = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) return null;
    return Math.round(num * 100) / 100;
  };

  const handleSaveInlineRow = (item: FoodItem) => {
    const d = getDraft(item);
    const parsedPrep = Number.parseInt(d.prepTime.trim(), 10);
    const validPrep = Number.isFinite(parsedPrep) && parsedPrep > 0 ? parsedPrep : item.prepTimeMinutes;
    const parsedIngredients = d.ingredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onQuickUpdateFood(item.id, {
      prepTimeMinutes: validPrep,
      prices: {
        SINGLE: parsePriceInput(d.single),
        DOUBLE: parsePriceInput(d.double),
        FAMILY: parsePriceInput(d.family),
      },
      ingredients: parsedIngredients.length > 0 ? parsedIngredients : item.ingredients,
    });
    setSavedRowId(item.id);
    setTimeout(() => setSavedRowId(null), 2000);
  };

  const handleSaveAllDrafts = () => {
    for (const item of menuItems) {
      if (!rowDrafts[item.id]) continue;
      handleSaveInlineRow(item);
    }
    setMenuBackupStatus('All modified dishes saved!');
    setTimeout(() => setMenuBackupStatus(null), 2500);
  };

  const handleExportMenuJson = () => {
    const blob = new Blob([JSON.stringify(menuItems, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TeluguAromas-Menu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMenuBackupStatus('Menu exported to JSON.');
    setTimeout(() => setMenuBackupStatus(null), 2500);
  };

  const handleImportMenuJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setMenuBackupStatus('Invalid menu JSON file.');
          return;
        }
        onImportMenu(parsed as FoodItem[]);
        setRowDrafts({});
        setMenuBackupStatus(`Imported ${parsed.length} dishes successfully.`);
        setTimeout(() => setMenuBackupStatus(null), 3000);
      } catch {
        setMenuBackupStatus('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const openNewDishForm = () => {
    setEditingDish({
      id: `dish-${Date.now()}`,
      name: '',
      tagline: 'Freshly prepared Andhra favourite.',
      category: 'Andhra Specialities',
      description: '',
      components: [],
      ingredients: [],
      ingredientsNote: 'Configured by restaurant admin',
      nutrition: {
        caloriesKcal: 350,
        proteinGrams: 10,
        carbsGrams: 48,
        fatsGrams: 12,
        sugarGrams: 3,
      },
      nutritionNote: 'Configured by restaurant admin (per Single Pack serving)',
      prices: { SINGLE: null, DOUBLE: null, FAMILY: null },
      prepTimeMinutes: 15,
      dietary: 'VEG',
      available: true,
      isPopular: false,
      isTodaySpecial: false,
      imageUrl: '/src/assets/images/dish_andhra_biryani_1796475783143.jpg',
    });
    setDishFormOpen(true);
  };

  const openEditDishForm = (item: FoodItem) => {
    setEditingDish({
      ...item,
      components: [...item.components],
      ingredients: [...item.ingredients],
      nutrition: { ...item.nutrition },
    });
    setDishFormOpen(true);
  };

  const unpricedCount = menuItems.filter(
    (m) => m.prices.SINGLE === null && m.prices.DOUBLE === null && m.prices.FAMILY === null
  ).length;

  const pendingPaymentsCount = orders.filter(
    (o) => o.paymentStatus === 'Pending Verification'
  ).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#33231D]/12 pb-5">
        <div>
          <p className="text-xs font-medium text-[#6B554B]">
            {settings.restaurantName} · {settings.outletName} Self-Service Management Console
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#33231D]">
            Restaurant Admin Dashboard
          </h1>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-[#33231D]/20 bg-white px-4 py-2 text-xs font-semibold text-[#33231D] hover:bg-[#F7EBDC] whitespace-nowrap"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[#33231D]/12 pb-3" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#641E16] text-white'
                : 'bg-white text-[#33231D] border border-[#33231D]/12 hover:bg-[#F7EBDC]'
            }`}
          >
            {tab.label}
            {tab.id === 'pricing' && unpricedCount > 0 ? ` (${unpricedCount} unpriced)` : ''}
            {tab.id === 'payments' && pendingPaymentsCount > 0
              ? ` (${pendingPaymentsCount} pending)`
              : ''}
          </button>
        ))}
      </div>

      {/* A. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-xl border border-[#33231D]/12 bg-white p-5">
              <p className="text-xs text-[#6B554B]">Total Orders</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#33231D] tabular-nums">
                {stats.totalOrders}
              </p>
            </div>
            <div className="rounded-xl border border-[#33231D]/12 bg-white p-5">
              <p className="text-xs text-[#6B554B]">Today&apos;s Orders</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#33231D] tabular-nums">
                {stats.todayOrders}
              </p>
            </div>
            <div className="rounded-xl border border-[#33231D]/12 bg-white p-5">
              <p className="text-xs text-[#6B554B]">Pending Orders</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#641E16] tabular-nums">
                {stats.pendingOrders}
              </p>
            </div>
            <div className="rounded-xl border border-[#33231D]/12 bg-white p-5">
              <p className="text-xs text-[#6B554B]">Completed Orders</p>
              <p className="mt-2 font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                {stats.completedOrders}
              </p>
            </div>
            <div className="col-span-2 lg:col-span-1 rounded-xl border border-[#33231D]/12 bg-white p-5">
              <p className="text-xs text-[#6B554B]">Total Sales</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#33231D] tabular-nums">
                {formatINR(stats.totalSales)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#33231D]/12 bg-white p-6">
            <h2 className="font-display text-xl font-semibold text-[#33231D]">
              Popular Food Items (By Order Volume)
            </h2>
            {stats.popularDishes.length === 0 ? (
              <p className="mt-3 text-sm text-[#6B554B]">No order data yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#33231D]/12 text-xs text-[#6B554B]">
                      <th className="py-2.5 pr-4 font-semibold">Dish Name</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Units Ordered</th>
                      <th className="py-2.5 pl-4 text-right font-semibold">Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#33231D]/8">
                    {stats.popularDishes.map((d) => (
                      <tr key={d.foodName}>
                        <td className="py-3 pr-4 font-medium text-[#33231D]">{d.foodName}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {d.totalQuantity}
                        </td>
                        <td className="py-3 pl-4 text-right font-mono font-semibold tabular-nums">
                          {formatINR(d.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* B. SELF-SERVICE FOOD, INGREDIENTS, PREP TIME & AVAILABILITY */}
      {activeTab === 'food' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#33231D]/12 bg-white p-4">
            <p className="text-xs sm:text-sm text-[#6B554B] max-w-2xl">
              Edit <strong>prices</strong>, <strong>ingredients</strong>, <strong>availability</strong>, and <strong>preparation times</strong> live right here—changes reflect on the customer QR menu immediately without touching source code.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportMenuJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#33231D] hover:bg-[#FFF8ED]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export JSON</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#33231D] hover:bg-[#FFF8ED]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Import JSON</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  onChange={(e) => handleImportMenuJson(e.target.files?.[0])}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  onResetMenu();
                  setRowDrafts({});
                  setMenuBackupStatus('Restored default menu.');
                  setTimeout(() => setMenuBackupStatus(null), 2500);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#6B554B] hover:bg-[#FFF8ED]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={openNewDishForm}
                className="inline-flex items-center gap-2 rounded-lg bg-[#641E16] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A140E] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add New Dish</span>
              </button>
            </div>
          </div>

          {menuBackupStatus && (
            <p className="text-xs font-semibold text-emerald-800">{menuBackupStatus}</p>
          )}

          {/* Admin Menu Search + Category Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B554B]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Filter dishes in admin"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dish or ingredient..."
                className="w-full rounded-lg border border-[#33231D]/20 bg-white py-2 pl-9 pr-3 text-xs text-[#33231D] focus:border-[#641E16] focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter admin dishes by category"
              value={menuCatFilter}
              onChange={(e) => setMenuCatFilter(e.target.value as CategoryName | 'All')}
              className="rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-xs font-semibold text-[#33231D]"
            >
              <option value="All">All Categories ({menuItems.length})</option>
              {FOOD_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {Object.keys(rowDrafts).length > 0 && (
              <button
                type="button"
                onClick={handleSaveAllDrafts}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Save All Modified Rows
              </button>
            )}
          </div>

          {dishFormOpen && editingDish && (
            <DishEditorForm
              dish={editingDish}
              onCancel={() => {
                setDishFormOpen(false);
                setEditingDish(null);
              }}
              onSave={(saved) => {
                onSaveFood(saved);
                setDishFormOpen(false);
                setEditingDish(null);
              }}
              onUploadImage={(file, cb) => handleImageFileUpload(file, cb)}
            />
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#33231D]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#33231D]/12 bg-[#FFF8ED] text-xs text-[#6B554B]">
                  <th className="py-3 px-4 font-semibold">Dish &amp; Ingredients</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Prep (min)</th>
                  <th className="py-3 px-4 font-semibold">Single (₹)</th>
                  <th className="py-3 px-4 font-semibold">Availability</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#33231D]/8">
                {filteredAdminMenu.map((item) => {
                  const draft = getDraft(item);
                  const isExpanded = expandedIngredientsId === item.id;

                  return (
                    <tr
                      key={item.id}
                      data-testid={`admin-food-row-${item.id}`}
                      className="hover:bg-[#FFF8ED]/40 align-top"
                    >
                      <td className="py-3 px-4 min-w-[240px]">
                        <p className="font-medium text-[#33231D]">{item.name}</p>
                        <p className="text-xs text-[#6B554B] line-clamp-1">
                          Ingredients: {item.ingredients.join(', ') || 'Not specified'}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#6B554B] tabular-nums">
                          {item.nutrition.caloriesKcal} kcal · P {item.nutrition.proteinGrams}g · C{' '}
                          {item.nutrition.carbsGrams}g · F {item.nutrition.fatsGrams}g · Sugar{' '}
                          {item.nutrition.sugarGrams}g
                        </p>

                        {isExpanded && (
                          <div className="mt-2.5 rounded-lg border border-[#33231D]/15 bg-[#FFF8ED] p-3 space-y-2">
                            <label
                              htmlFor={`quick-ing-${item.id}`}
                              className="block text-[11px] font-semibold text-[#33231D]"
                            >
                              Quick Edit Ingredients (comma-separated)
                            </label>
                            <input
                              id={`quick-ing-${item.id}`}
                              type="text"
                              value={draft.ingredientsText}
                              onChange={(e) =>
                                updateDraft(item, { ingredientsText: e.target.value })
                              }
                              className="w-full rounded border border-[#33231D]/20 bg-white px-2.5 py-1.5 text-xs text-[#33231D]"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label
                                  htmlFor={`quick-dbl-${item.id}`}
                                  className="block text-[11px] font-semibold text-[#6B554B]"
                                >
                                  Double Pack (₹)
                                </label>
                                <input
                                  id={`quick-dbl-${item.id}`}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={draft.double}
                                  placeholder="Optional"
                                  onChange={(e) => updateDraft(item, { double: e.target.value })}
                                  className="w-full rounded border border-[#33231D]/20 bg-white px-2 py-1 font-mono text-xs"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`quick-fam-${item.id}`}
                                  className="block text-[11px] font-semibold text-[#6B554B]"
                                >
                                  Family Pack (₹)
                                </label>
                                <input
                                  id={`quick-fam-${item.id}`}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={draft.family}
                                  placeholder="Optional"
                                  onChange={(e) => updateDraft(item, { family: e.target.value })}
                                  className="w-full rounded border border-[#33231D]/20 bg-white px-2 py-1 font-mono text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-xs text-[#6B554B] whitespace-nowrap">
                        {item.category}
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="1"
                          max="180"
                          aria-label={`${item.name} prep time minutes`}
                          value={draft.prepTime}
                          onChange={(e) => updateDraft(item, { prepTime: e.target.value })}
                          className="w-16 rounded-lg border border-[#33231D]/20 px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${item.name} quick Single Pack price`}
                          value={draft.single}
                          placeholder="Not set"
                          onChange={(e) => updateDraft(item, { single: e.target.value })}
                          className="w-24 rounded-lg border border-[#33231D]/20 px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            onQuickUpdateFood(item.id, { available: !item.available })
                          }
                          className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                            item.available
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-red-50 text-[#991B1B] border border-red-200'
                          }`}
                        >
                          {item.available ? 'Available' : 'Unavailable'}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSaveInlineRow(item)}
                          className="rounded-md bg-[#641E16] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4A140E]"
                        >
                          {savedRowId === item.id ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedIngredientsId(isExpanded ? null : item.id)
                          }
                          className="rounded-md border border-[#33231D]/20 px-2.5 py-1.5 text-xs font-semibold text-[#33231D] hover:bg-[#FFF8ED]"
                        >
                          {isExpanded ? 'Hide' : 'Ingredients'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDishForm(item)}
                          className="rounded-md border border-[#33231D]/20 px-2.5 py-1.5 text-xs font-semibold text-[#33231D] hover:bg-[#FFF8ED]"
                        >
                          Full Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFood(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex items-center rounded-md border border-red-200 px-2 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* C. 3-TIER PORTION PRICE & PREP TIME MANAGEMENT */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#33231D]/12 bg-white p-4 text-sm text-[#33231D]">
            <p className="text-xs sm:text-sm max-w-2xl">
              Configure <strong>Single Pack</strong>, <strong>Double Pack</strong>, and{' '}
              <strong>Family Pack</strong> prices, <strong>Prep Time</strong>, and{' '}
              <strong>Availability</strong> independently for every dish.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="search"
                aria-label="Filter portion pricing list"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dish..."
                className="rounded-lg border border-[#33231D]/20 px-3 py-1.5 text-xs text-[#33231D]"
              />
              {Object.keys(rowDrafts).length > 0 && (
                <button
                  type="button"
                  onClick={handleSaveAllDrafts}
                  className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  Save All Edits
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#33231D]/12 bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#33231D]/12 bg-[#FFF8ED] text-xs text-[#6B554B]">
                  <th className="py-3 px-4 font-semibold">Dish Name</th>
                  <th className="py-3 px-4 font-semibold">Single Pack (₹)</th>
                  <th className="py-3 px-4 font-semibold">Double Pack (₹)</th>
                  <th className="py-3 px-4 font-semibold">Family Pack (₹)</th>
                  <th className="py-3 px-4 font-semibold">Prep (min)</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#33231D]/8">
                {filteredAdminMenu.map((item) => {
                  const draft = getDraft(item);
                  return (
                    <tr key={item.id} data-testid={`price-row-${item.id}`}>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#33231D]">{item.name}</p>
                        <p className="text-xs text-[#6B554B]">{item.category}</p>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${item.name} Single Pack price`}
                          value={draft.single}
                          placeholder="Not set"
                          onChange={(e) => updateDraft(item, { single: e.target.value })}
                          className="w-24 rounded-lg border border-[#33231D]/20 px-2.5 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${item.name} Double Pack price`}
                          value={draft.double}
                          placeholder="Configurable"
                          onChange={(e) => updateDraft(item, { double: e.target.value })}
                          className="w-24 rounded-lg border border-[#33231D]/20 px-2.5 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${item.name} Family Pack price`}
                          value={draft.family}
                          placeholder="Configurable"
                          onChange={(e) => updateDraft(item, { family: e.target.value })}
                          className="w-24 rounded-lg border border-[#33231D]/20 px-2.5 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min="1"
                          max="180"
                          aria-label={`${item.name} pricing tab prep time`}
                          value={draft.prepTime}
                          onChange={(e) => updateDraft(item, { prepTime: e.target.value })}
                          className="w-16 rounded-lg border border-[#33231D]/20 px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#641E16] focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            onQuickUpdateFood(item.id, { available: !item.available })
                          }
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                            item.available
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-red-50 text-[#991B1B] border border-red-200'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold out'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            handleSaveInlineRow(item);
                            onUpdatePrices(item.id, {
                              SINGLE: parsePriceInput(draft.single),
                              DOUBLE: parsePriceInput(draft.double),
                              FAMILY: parsePriceInput(draft.family),
                            });
                          }}
                          className="rounded-lg bg-[#641E16] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4A140E]"
                        >
                          {savedRowId === item.id ? 'Saved' : 'Save'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* D. ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#33231D]/12 bg-white p-8 text-center text-sm text-[#6B554B]">
              No customer orders yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-2xl border border-[#33231D]/12 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#33231D]/10 pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#641E16] tabular-nums">
                        {order.orderId} · Table {order.tableCode}
                      </p>
                      <p className="text-xs text-[#6B554B]">
                        Placed {new Date(order.createdAt).toLocaleString()} · Payment:{' '}
                        <strong>{order.paymentStatus}</strong>
                        {order.customerUtr ? ` · UTR: ${order.customerUtr}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-lg font-bold text-[#33231D] tabular-nums">
                        {formatINR(order.totalAmount)}
                      </span>
                      <select
                        aria-label={`Order status for ${order.orderId}`}
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(order.orderId, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-[#33231D]/20 bg-[#FFF8ED] px-3 py-1.5 text-xs font-semibold text-[#33231D]"
                      >
                        {ORDER_STATUS_SEQUENCE.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <ul className="text-xs text-[#33231D] space-y-1">
                    {order.items.map((line, i) => (
                      <li key={i} className="flex justify-between">
                        <span>
                          {line.foodName} ({PORTION_LABELS[line.portion]}) × {line.quantity}
                        </span>
                        <span className="font-mono tabular-nums">{formatINR(line.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* E. PAYMENT VERIFICATION & OFFICIAL RESTAURANT UPI QR */}
      {activeTab === 'payments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#33231D]/12 bg-white p-6 lg:col-span-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#33231D]">
              Official Restaurant UPI QR &amp; VPA
            </h2>
            <p className="text-xs text-[#6B554B] leading-relaxed">
              Upload your restaurant&apos;s actual merchant UPI QR image and optional UPI ID. Payments are never marked successful automatically on scan—staff must verify the exact bill amount received below.
            </p>

            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#33231D]/25 bg-[#FFF8ED] p-5 text-center">
              {settings.upiQrImageUrl ? (
                <img
                  src={settings.upiQrImageUrl}
                  alt="Uploaded Restaurant UPI QR"
                  referrerPolicy="no-referrer"
                  className="h-48 w-48 object-contain"
                />
              ) : (
                <div className="py-6 space-y-2 text-[#6B554B]">
                  <QrCode className="mx-auto h-10 w-10 text-[#641E16]/50" aria-hidden="true" />
                  <p className="text-xs">No official UPI QR uploaded yet</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#641E16] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A140E]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload UPI QR Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleImageFileUpload(e.target.files?.[0], (dataUrl) =>
                      onUpdateSettings({ ...settings, upiQrImageUrl: dataUrl })
                    )
                  }
                />
              </label>
              {settings.upiQrImageUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, upiQrImageUrl: null })}
                  className="rounded-lg border border-[#33231D]/20 px-3 py-2.5 text-xs font-semibold text-[#991B1B]"
                >
                  Remove QR
                </button>
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#33231D]/10">
              <div className="space-y-1">
                <label htmlFor="upi-vpa" className="text-xs font-semibold text-[#33231D]">
                  Restaurant UPI ID / VPA (Optional — enables exact-amount UPI app link)
                </label>
                <input
                  id="upi-vpa"
                  type="text"
                  value={settings.upiVpa ?? ''}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, upiVpa: e.target.value })
                  }
                  placeholder="e.g. teluguaromas@okicici"
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 font-mono text-xs text-[#33231D]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="upi-merchant" className="text-xs font-semibold text-[#33231D]">
                  Merchant Payee Name
                </label>
                <input
                  id="upi-merchant"
                  type="text"
                  value={settings.upiMerchantName ?? settings.restaurantName}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, upiMerchantName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-xs text-[#33231D]"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="upi-instructions" className="text-xs font-semibold text-[#33231D]">
                  Customer Payment Instructions
                </label>
                <textarea
                  id="upi-instructions"
                  rows={2}
                  value={settings.upiInstructions}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, upiInstructions: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-xs text-[#33231D]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#33231D]/12 bg-white p-6 lg:col-span-7 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#33231D]">
                Verify Customer Payments (Exact Bill Match)
              </h2>
              <p className="mt-1 text-xs text-[#6B554B]">
                Confirm the exact rupee amount received in your UPI merchant app matches the order&apos;s Final Bill before marking paid.
              </p>
            </div>

            <div className="divide-y divide-[#33231D]/10">
              {orders.map((order) => {
                const billCheck = verifyOrderBillMatchesItems(order);
                const defaultAmtStr =
                  verifyAmountDrafts[order.orderId] ??
                  (order.customerReportedAmount !== undefined
                    ? order.customerReportedAmount.toFixed(2)
                    : order.totalAmount.toFixed(2));
                const err = paymentErrors[order.orderId];

                return (
                  <div
                    key={order.orderId}
                    data-testid={`admin-payment-row-${order.orderId}`}
                    className="py-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="font-mono text-sm font-semibold text-[#33231D] tabular-nums">
                          {order.orderId} · Table {order.tableCode} · Final Bill:{' '}
                          <span className="text-[#641E16]">{formatINR(order.totalAmount)}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B554B]">
                          <span>
                            Status: <strong>{order.paymentStatus}</strong>
                          </span>
                          {billCheck.valid ? (
                            <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Items Sum Matches Bill
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#991B1B] font-semibold">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                              Items Sum Mismatch ({formatINR(billCheck.computedTotal)})
                            </span>
                          )}
                        </div>
                        {order.customerUtr && (
                          <p className="font-mono text-xs text-[#33231D] bg-[#FFF8ED] inline-block px-2.5 py-1 rounded border border-[#33231D]/12">
                            Customer UTR: <strong>{order.customerUtr}</strong> · Declared Paid:{' '}
                            <strong>{formatINR(order.customerReportedAmount)}</strong>
                          </p>
                        )}
                      </div>

                      {order.paymentStatus === 'Verified & Paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            onVerifyOrderPayment(order.orderId, 'RESET');
                            setPaymentErrors((p) => {
                              const next = { ...p };
                              delete next[order.orderId];
                              return next;
                            });
                          }}
                          className="rounded-lg border border-[#33231D]/20 px-3 py-1.5 text-xs font-semibold text-[#33231D]"
                        >
                          Revert to Unpaid
                        </button>
                      )}
                    </div>

                    {order.paymentStatus !== 'Verified & Paid' && (
                      <div className="rounded-xl border border-[#33231D]/12 bg-[#FFF8ED]/70 p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="space-y-1">
                            <label
                              htmlFor={`verify-amt-${order.orderId}`}
                              className="block text-[11px] font-semibold text-[#33231D]"
                            >
                              Received Amount (₹)
                            </label>
                            <input
                              id={`verify-amt-${order.orderId}`}
                              type="number"
                              step="0.01"
                              value={defaultAmtStr}
                              onChange={(e) =>
                                setVerifyAmountDrafts((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value,
                                }))
                              }
                              className="w-32 rounded-lg border border-[#33231D]/20 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums"
                            />
                          </div>

                          <div className="flex-1 min-w-[160px] space-y-1">
                            <label
                              htmlFor={`reject-reason-${order.orderId}`}
                              className="block text-[11px] font-semibold text-[#6B554B]"
                            >
                              Mismatch Reason (only if rejecting)
                            </label>
                            <input
                              id={`reject-reason-${order.orderId}`}
                              type="text"
                              value={rejectReasonDrafts[order.orderId] ?? ''}
                              onChange={(e) =>
                                setRejectReasonDrafts((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value,
                                }))
                              }
                              placeholder="Optional note if mismatch..."
                              className="w-full rounded-lg border border-[#33231D]/20 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const parsed = Number(defaultAmtStr);
                                const res = onVerifyOrderPayment(
                                  order.orderId,
                                  'VERIFY',
                                  Number.isFinite(parsed) ? parsed : undefined
                                );
                                if (!res.ok) {
                                  setPaymentErrors((prev) => ({
                                    ...prev,
                                    [order.orderId]:
                                      res.error ?? 'Exact amount verification failed.',
                                  }));
                                } else {
                                  setPaymentErrors((prev) => {
                                    const next = { ...prev };
                                    delete next[order.orderId];
                                    return next;
                                  });
                                  setPaymentSuccessId(order.orderId);
                                  setTimeout(() => setPaymentSuccessId(null), 2500);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Verify &amp; Mark Paid</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onVerifyOrderPayment(
                                  order.orderId,
                                  'REJECT',
                                  undefined,
                                  rejectReasonDrafts[order.orderId]
                                );
                                setPaymentErrors((prev) => {
                                  const next = { ...prev };
                                  delete next[order.orderId];
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-[#991B1B] hover:bg-red-50 whitespace-nowrap"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Flag Mismatch</span>
                            </button>
                          </div>
                        </div>

                        {err && (
                          <p role="alert" className="text-xs font-semibold text-[#991B1B]">
                            {err}
                          </p>
                        )}
                      </div>
                    )}

                    {paymentSuccessId === order.orderId && (
                      <p className="text-xs font-semibold text-emerald-800">
                        Exact payment verified and marked paid!
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* F. RESTAURANT SETTINGS & TABLE QR CODE SYSTEM */}
      {activeTab === 'settings' && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-[#33231D]/12 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#33231D]">
                Restaurant Profile &amp; Branding
              </h2>
              <span className="text-xs text-emerald-800 font-medium">
                Changes saved automatically
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="set-name" className="text-xs font-semibold text-[#33231D]">
                  Restaurant Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  value={settings.restaurantName}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, restaurantName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="set-contact" className="text-xs font-semibold text-[#33231D]">
                  Contact Number
                </label>
                <input
                  id="set-contact"
                  type="text"
                  value={settings.contactNumber}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, contactNumber: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label htmlFor="set-address" className="text-xs font-semibold text-[#33231D]">
                  Address
                </label>
                <input
                  id="set-address"
                  type="text"
                  value={settings.address}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, address: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="set-hours" className="text-xs font-semibold text-[#33231D]">
                  Opening Hours
                </label>
                <input
                  id="set-hours"
                  type="text"
                  value={settings.openingHours}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, openingHours: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-[#33231D]">
                  Restaurant Logo
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#33231D]/20 bg-[#FFF8ED] px-3.5 py-2 text-xs font-semibold text-[#33231D] hover:bg-[#F7EBDC]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleImageFileUpload(e.target.files?.[0], (url) =>
                        onUpdateSettings({ ...settings, logoImageUrl: url })
                      )
                    }
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Table-Specific QR Generator */}
          <div className="rounded-2xl border border-[#33231D]/12 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#33231D]">
                  Table-Specific QR Code Generator
                </h2>
                <p className="text-xs text-[#6B554B]">
                  Download scannable PNG QR codes for every table. Scanning opens the menu with the table automatically selected.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="999"
                  placeholder="Table #"
                  aria-label="New table number"
                  value={newTableNumber}
                  onChange={(e) => setNewTableNumber(e.target.value)}
                  className="w-24 rounded-lg border border-[#33231D]/20 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min="1"
                  max="20"
                  placeholder="Seats"
                  aria-label="Seating capacity"
                  value={newTableSeats}
                  onChange={(e) => setNewTableSeats(e.target.value)}
                  className="w-20 rounded-lg border border-[#33231D]/20 px-3 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    const num = Number.parseInt(newTableNumber, 10);
                    const seats = Number.parseInt(newTableSeats, 10) || 4;
                    if (num > 0) {
                      onAddTable(num, seats);
                      setNewTableNumber('');
                    }
                  }}
                  className="rounded-lg bg-[#641E16] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A140E] whitespace-nowrap"
                >
                  Add Table
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {tables.map((t) => {
                const qrImg = qrDataUrls[t.tableCode];
                return (
                  <div
                    key={t.id}
                    className="flex flex-col items-center rounded-xl border border-[#33231D]/12 bg-[#FFF8ED] p-3 text-center"
                  >
                    <p className="font-display text-base font-bold text-[#641E16] tabular-nums">
                      {t.tableCode}
                    </p>
                    <p className="text-[11px] text-[#6B554B]">{t.seatingCapacity} seats</p>
                    <div className="my-2.5 flex h-28 w-28 items-center justify-center rounded-lg bg-white p-1.5 border border-[#33231D]/10">
                      {qrImg ? (
                        <img
                          src={qrImg}
                          alt={`QR code for Table ${t.tableCode}`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-[11px] text-[#6B554B]">Generating...</span>
                      )}
                    </div>
                    {qrImg && (
                      <a
                        href={qrImg}
                        download={`TeluguAromas-${t.tableCode}-QR.png`}
                        className="inline-flex items-center gap-1 rounded-md border border-[#33231D]/20 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#33231D] hover:bg-[#F7EBDC]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface DishEditorFormProps {
  dish: FoodItem;
  onCancel: () => void;
  onSave: (item: FoodItem) => void;
  onUploadImage: (file: File | undefined, cb: (url: string) => void) => void;
}

function DishEditorForm({ dish, onCancel, onSave, onUploadImage }: DishEditorFormProps) {
  const [name, setName] = useState(dish.name);
  const [tagline, setTagline] = useState(dish.tagline);
  const [category, setCategory] = useState<CategoryName>(dish.category);
  const [description, setDescription] = useState(dish.description);
  const [componentsText, setComponentsText] = useState(dish.components.join(', '));
  const [ingredientsText, setIngredientsText] = useState(dish.ingredients.join(', '));
  const [prepTime, setPrepTime] = useState(String(dish.prepTimeMinutes));
  const [dietary, setDietary] = useState<DietaryType>(dish.dietary);
  const [caloriesKcal, setCaloriesKcal] = useState(String(dish.nutrition.caloriesKcal));
  const [proteinGrams, setProteinGrams] = useState(String(dish.nutrition.proteinGrams));
  const [carbsGrams, setCarbsGrams] = useState(String(dish.nutrition.carbsGrams));
  const [fatsGrams, setFatsGrams] = useState(String(dish.nutrition.fatsGrams));
  const [sugarGrams, setSugarGrams] = useState(String(dish.nutrition.sugarGrams));
  const [singlePrice, setSinglePrice] = useState(
    dish.prices.SINGLE !== null ? String(dish.prices.SINGLE) : ''
  );
  const [doublePrice, setDoublePrice] = useState(
    dish.prices.DOUBLE !== null ? String(dish.prices.DOUBLE) : ''
  );
  const [familyPrice, setFamilyPrice] = useState(
    dish.prices.FAMILY !== null ? String(dish.prices.FAMILY) : ''
  );
  const [imageUrl, setImageUrl] = useState(dish.imageUrl);
  const [isPopular, setIsPopular] = useState(dish.isPopular);
  const [isTodaySpecial, setIsTodaySpecial] = useState(dish.isTodaySpecial);
  const [error, setError] = useState('');

  const parseOpt = (v: string): number | null => {
    const t = v.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
  };

  const parseNonNeg = (v: string, fallback = 0): number => {
    const n = Number(v.trim());
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : fallback;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Dish name is required.');
      return;
    }
    const prep = Number.parseInt(prepTime, 10);
    if (!Number.isFinite(prep) || prep <= 0) {
      setError('Preparation time must be at least 1 minute.');
      return;
    }
    const parsedIngredients = ingredientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedComponents = componentsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...dish,
      name: name.trim(),
      tagline: tagline.trim() || 'Freshly prepared to order at Telugu Aromas.',
      category,
      description: description.trim() || 'Freshly prepared to order at Telugu Aromas.',
      components: parsedComponents.length > 0 ? parsedComponents : parsedIngredients,
      ingredients: parsedIngredients,
      ingredientsNote: 'Configured by restaurant admin',
      nutrition: {
        caloriesKcal: Math.round(parseNonNeg(caloriesKcal, 0)),
        proteinGrams: parseNonNeg(proteinGrams, 0),
        carbsGrams: parseNonNeg(carbsGrams, 0),
        fatsGrams: parseNonNeg(fatsGrams, 0),
        sugarGrams: parseNonNeg(sugarGrams, 0),
      },
      nutritionNote: 'Configured by restaurant admin (per Single Pack serving)',
      prepTimeMinutes: prep,
      dietary,
      prices: {
        SINGLE: parseOpt(singlePrice),
        DOUBLE: parseOpt(doublePrice),
        FAMILY: parseOpt(familyPrice),
      },
      imageUrl,
      isPopular,
      isTodaySpecial,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#641E16]/30 bg-white p-6 space-y-4"
    >
      <h3 className="font-display text-lg font-semibold text-[#33231D]">
        {dish.name ? `Edit Dish: ${dish.name}` : 'Add New Menu Dish'}
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="dish-name" className="text-xs font-semibold">
            Dish Name
          </label>
          <input
            id="dish-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="dish-category" className="text-xs font-semibold">
            Category
          </label>
          <select
            id="dish-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryName)}
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          >
            {FOOD_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="dish-dietary" className="text-xs font-semibold">
            Dietary Type
          </label>
          <select
            id="dish-dietary"
            value={dietary}
            onChange={(e) => setDietary(e.target.value as DietaryType)}
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          >
            <option value="VEG">Vegetarian</option>
            <option value="NON_VEG">Non-Vegetarian</option>
          </select>
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label htmlFor="dish-tagline" className="text-xs font-semibold">
            Showcase Headline Tagline
          </label>
          <input
            id="dish-tagline"
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Crisp golden roast, molten cheese heart."
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="dish-desc" className="text-xs font-semibold">
            Description
          </label>
          <input
            id="dish-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="dish-prep" className="text-xs font-semibold">
            Prep Time (mins)
          </label>
          <input
            id="dish-prep"
            type="number"
            min="1"
            value={prepTime}
            onChange={(e) => setPrepTime(e.target.value)}
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm font-mono"
          />
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label htmlFor="dish-components" className="text-xs font-semibold">
            Food Components Served (comma-separated)
          </label>
          <input
            id="dish-components"
            type="text"
            value={componentsText}
            onChange={(e) => setComponentsText(e.target.value)}
            placeholder="Crisp dosa crepe, Spiced potato masala, Coconut chutney, Hot sambar"
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1 sm:col-span-3">
          <label htmlFor="dish-ingredients" className="text-xs font-semibold">
            Key Ingredients (comma-separated)
          </label>
          <input
            id="dish-ingredients"
            type="text"
            value={ingredientsText}
            onChange={(e) => setIngredientsText(e.target.value)}
            placeholder="Rice batter, Ghee, Spices"
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm"
          />
        </div>

        {/* Nutrition Fields */}
        <div className="sm:col-span-3 rounded-xl border border-[#33231D]/12 bg-[#FFF8ED] p-4 space-y-3">
          <p className="text-xs font-semibold text-[#641E16]">
            Nutrition Profile (Per Single Pack Serving)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="space-y-1">
              <label htmlFor="dish-cal" className="text-xs font-semibold">
                Calories (kcal)
              </label>
              <input
                id="dish-cal"
                type="number"
                min="0"
                step="1"
                value={caloriesKcal}
                onChange={(e) => setCaloriesKcal(e.target.value)}
                className="w-full rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="dish-protein" className="text-xs font-semibold">
                Protein (g)
              </label>
              <input
                id="dish-protein"
                type="number"
                min="0"
                step="0.1"
                value={proteinGrams}
                onChange={(e) => setProteinGrams(e.target.value)}
                className="w-full rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="dish-carbs" className="text-xs font-semibold">
                Carbs (g)
              </label>
              <input
                id="dish-carbs"
                type="number"
                min="0"
                step="0.1"
                value={carbsGrams}
                onChange={(e) => setCarbsGrams(e.target.value)}
                className="w-full rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="dish-fats" className="text-xs font-semibold">
                Fats (g)
              </label>
              <input
                id="dish-fats"
                type="number"
                min="0"
                step="0.1"
                value={fatsGrams}
                onChange={(e) => setFatsGrams(e.target.value)}
                className="w-full rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="dish-sugar" className="text-xs font-semibold">
                Sugar (g)
              </label>
              <input
                id="dish-sugar"
                type="number"
                min="0"
                step="0.1"
                value={sugarGrams}
                onChange={(e) => setSugarGrams(e.target.value)}
                className="w-full rounded-lg border border-[#33231D]/20 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="dish-single" className="text-xs font-semibold">
            Single Pack Price (₹)
          </label>
          <input
            id="dish-single"
            type="number"
            step="0.01"
            value={singlePrice}
            onChange={(e) => setSinglePrice(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="dish-double" className="text-xs font-semibold">
            Double Pack Price (₹)
          </label>
          <input
            id="dish-double"
            type="number"
            step="0.01"
            value={doublePrice}
            onChange={(e) => setDoublePrice(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="dish-family" className="text-xs font-semibold">
            Family Pack Price (₹)
          </label>
          <input
            id="dish-family"
            type="number"
            step="0.01"
            value={familyPrice}
            onChange={(e) => setFamilyPrice(e.target.value)}
            placeholder="Optional"
            className="w-full rounded-lg border border-[#33231D]/20 px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-2">
        <label className="inline-flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={isPopular}
            onChange={(e) => setIsPopular(e.target.checked)}
          />
          <span>Feature in Popular Dishes</span>
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={isTodaySpecial}
            onChange={(e) => setIsTodaySpecial(e.target.checked)}
          />
          <span>Feature in Today&apos;s Special</span>
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#33231D]/20 bg-[#FFF8ED] px-3 py-1.5 text-xs font-semibold">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Upload Food Photo</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => onUploadImage(e.target.files?.[0], setImageUrl)}
          />
        </label>
      </div>

      {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-[#33231D]/20 px-4 py-2 text-xs font-semibold text-[#33231D]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-lg bg-[#641E16] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4A140E]"
        >
          Save Dish
        </button>
      </div>
    </form>
  );
}
