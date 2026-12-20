import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 25;

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const CATEGORIES = [
  { id: "all", label: "All", emoji: "🛒" },
  { id: "Grains & Staples", label: "Grains & Staples", emoji: "🌾" },
  { id: "Pulses & Lentils", label: "Pulses & Lentils", emoji: "🫘" },
  { id: "Oils & Ghee", label: "Oils & Ghee", emoji: "🛢️" },
  { id: "Spices & Masala", label: "Spices & Masala", emoji: "🌶️" },
  { id: "Daily Essentials", label: "Daily Essentials", emoji: "🥛" },
];

const PRODUCTS = [
  {
    id: "sona-masoori-5kg",
    name: "Sona Masoori Rice (5 kg)",
    unit: "5 kg bag",
    price: 295,
    category: "Grains & Staples",
    emoji: "🍚",
  },
  {
    id: "chakki-atta-10kg",
    name: "Whole Wheat Chakki Atta (10 kg)",
    unit: "10 kg bag",
    price: 430,
    category: "Grains & Staples",
    emoji: "🌾",
  },
  {
    id: "toor-dal-1kg",
    name: "Toor Dal Unpolished (1 kg)",
    unit: "1 kg pack",
    price: 165,
    category: "Pulses & Lentils",
    emoji: "🫘",
  },
  {
    id: "moong-dal-1kg",
    name: "Moong Dal Split (1 kg)",
    unit: "1 kg pack",
    price: 148,
    category: "Pulses & Lentils",
    emoji: "🫛",
  },
  {
    id: "groundnut-oil-1l",
    name: "Groundnut Cooking Oil (1 L)",
    unit: "1 L pouch",
    price: 195,
    category: "Oils & Ghee",
    emoji: "🛢️",
  },
  {
    id: "desi-ghee-500ml",
    name: "Desi Cow Ghee (500 ml)",
    unit: "500 ml jar",
    price: 360,
    category: "Oils & Ghee",
    emoji: "🫙",
  },
  {
    id: "haldi-200g",
    name: "Haldi Powder (200 g)",
    unit: "200 g pack",
    price: 68,
    category: "Spices & Masala",
    emoji: "🟡",
  },
  {
    id: "chilli-500g",
    name: "Red Chilli Powder (500 g)",
    unit: "500 g pack",
    price: 175,
    category: "Spices & Masala",
    emoji: "🌶️",
  },
  {
    id: "jaggery-1kg",
    name: "Jaggery / Gud (1 kg)",
    unit: "1 kg block",
    price: 72,
    category: "Daily Essentials",
    emoji: "🧱",
  },
  {
    id: "tea-dust-500g",
    name: "Tea Dust Premium (500 g)",
    unit: "500 g pack",
    price: 185,
    category: "Daily Essentials",
    emoji: "🍵",
  },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState({}); // { [productId]: qty }
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(25);
      if (!error && active && Array.isArray(data)) {
        setOrders(data);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCat =
        activeCategory === "all" || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, activeCategory]);

  const cartItems = useMemo(() => {
    return PRODUCTS.filter((p) => (cart[p.id] || 0) > 0).map((p) => ({
      ...p,
      qty: cart[p.id],
    }));
  }, [cart]);

  const { itemCount, subtotal, deliveryFee, total, remainingForFree, progressPct } =
    useMemo(() => {
      const count = cartItems.reduce((acc, item) => acc + item.qty, 0);
      const sub = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
      const free = sub === 0 || sub >= FREE_DELIVERY_THRESHOLD;
      const fee = free ? 0 : DELIVERY_FEE;
      const rem = Math.max(0, FREE_DELIVERY_THRESHOLD - sub);
      const pct = Math.min(100, Math.round((sub / FREE_DELIVERY_THRESHOLD) * 100));
      return {
        itemCount: count,
        subtotal: sub,
        deliveryFee: fee,
        total: sub + fee,
        remainingForFree: rem,
        progressPct: pct,
      };
    }, [cartItems]);

  function addItem(id) {
    setLastOrder(null);
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }

  function decItem(id) {
    setCart((prev) => {
      const nextQty = (prev[id] || 0) - 1;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[id];
      else copy[id] = nextQty;
      return copy;
    });
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!cartItems.length || submitting) return;
    setErrorMsg("");
    setSubmitting(true);

    const payload = {
      customer_name: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: cartItems.map(({ id, name, unit, price, qty }) => ({
        id,
        name,
        unit,
        price,
        qty,
      })),
      subtotal,
      delivery_fee: deliveryFee,
      total,
      status: "CONFIRMED",
      created_at: new Date().toISOString(),
    };

    try {
      let savedOrder = { ...payload, id: `ORD-${Date.now().toString().slice(-6)}` };

      if (supabase) {
        const { data, error } = await supabase
          .from("orders")
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        if (data) savedOrder = data;
      }

      setOrders((prev) => [savedOrder, ...prev]);
      setLastOrder(savedOrder);
      setCart({});
      setCustomerName("");
      setPhone("");
      setAddress("");
    } catch (err) {
      setErrorMsg(err?.message || "Could not place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900 pb-24 lg:pb-10">
      {/* Top Blinkit-style Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-300 font-black text-slate-900 shadow-xs">
              AM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                  Arbuda-Mart
                </h1>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  ⚡ 15 MINS
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Alugunoor, Karimnagar • Free delivery above ₹{FREE_DELIVERY_THRESHOLD}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOrders((v) => !v)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              Orders ({orders.length})
            </button>
            <a
              href="#checkout-panel"
              className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              🛒 Cart ({itemCount})
            </a>
          </div>
        </div>

        {/* Search + Category Pills */}
        <div className="border-t border-slate-100 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-2.5 space-y-2.5">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm">
                🔍
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rice, dal, oil, masala..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200/70"
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Optional Orders Drawer */}
      {showOrders && (
        <div className="mx-auto max-w-7xl px-4 pt-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold">Recent Orders ({orders.length})</h2>
              <button
                type="button"
                onClick={() => setShowOrders(false)}
                className="text-xs font-semibold text-emerald-700"
              >
                Close
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-500">No orders placed yet.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {orders.map((o, idx) => (
                  <div
                    key={o.id || idx}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{o.customer_name || "Customer"}</span>
                      <span>₹{o.total}</span>
                    </div>
                    <p className="mt-1 text-slate-500 truncate">{o.address}</p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                      {Array.isArray(o.items)
                        ? o.items.reduce((s, i) => s + (i.qty || 1), 0)
                        : 0}{" "}
                      items • {o.status || "CONFIRMED"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Storefront + Blinkit Cart Panel */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-5 lg:grid-cols-12">
        {/* Product Grid */}
        <section className="lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              {activeCategory === "all" ? "Everyday Kirana" : activeCategory}
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {filteredProducts.length} items
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {filteredProducts.map((product) => {
              const qty = cart[product.id] || 0;
              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition hover:border-emerald-500/50"
                >
                  <div>
                    <div className="relative mb-3 flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50/70 to-amber-50/70 text-5xl">
                      <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 shadow-2xs">
                        ⚡ 15 MINS
                      </span>
                      {product.emoji}
                    </div>
                    <p className="text-[11px] font-semibold text-emerald-700">
                      {product.category}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">{product.unit}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      ₹{product.price}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(product.id)}
                        className="rounded-lg border border-emerald-600 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                      >
                        ADD
                      </button>
                    ) : (
                      <div className="flex items-center rounded-lg bg-emerald-600 text-white">
                        <button
                          type="button"
                          onClick={() => decItem(product.id)}
                          className="px-2.5 py-1 text-xs font-extrabold hover:bg-emerald-700 rounded-l-lg"
                        >
                          −
                        </button>
                        <span className="min-w-5 text-center text-xs font-extrabold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addItem(product.id)}
                          className="px-2.5 py-1 text-xs font-extrabold hover:bg-emerald-700 rounded-r-lg"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Panel: Blinkit-style Cart (NO Razorpay / COD radios) */}
        <aside id="checkout-panel" className="lg:col-span-4">
          <div className="sticky top-32 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-amber-50/70 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <span className="text-lg">🛒</span>
                <h2 className="text-base font-extrabold text-slate-900">Cart</h2>
                <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs font-bold text-white">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>
              <span className="rounded-md bg-amber-300 px-2 py-0.5 text-[11px] font-black text-slate-900">
                ⚡ 15 MINS
              </span>
            </div>

            {/* Free Delivery Meter */}
            <div className="border-b border-slate-100 bg-emerald-50/50 px-4 py-2.5">
              <p className="text-xs font-semibold text-emerald-900">
                {subtotal > 0 && remainingForFree === 0
                  ? "🎉 Unlocked FREE delivery in
