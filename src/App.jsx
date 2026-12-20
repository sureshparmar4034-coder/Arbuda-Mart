import Logo from './components/Logo';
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
  { id: "sona-masoori-5kg", name: "Sona Masoori Rice (5 kg)", unit: "5 kg bag", price: 295, mrp: 330, category: "Grains & Staples", emoji: "🍚" },
  { id: "chakki-atta-10kg", name: "Whole Wheat Chakki Atta (10 kg)", unit: "10 kg bag", price: 430, mrp: 475, category: "Grains & Staples", emoji: "🌾" },
  { id: "toor-dal-1kg", name: "Toor Dal Unpolished (1 kg)", unit: "1 kg pack", price: 165, mrp: 185, category: "Pulses & Lentils", emoji: "🫘" },
  { id: "moong-dal-1kg", name: "Moong Dal Split (1 kg)", unit: "1 kg pack", price: 148, mrp: 165, category: "Pulses & Lentils", emoji: "🫛" },
  { id: "groundnut-oil-1l", name: "Groundnut Cooking Oil (1 L)", unit: "1 L pouch", price: 195, mrp: 220, category: "Oils & Ghee", emoji: "🛢️" },
  { id: "desi-ghee-500ml", name: "Desi Cow Ghee (500 ml)", unit: "500 ml jar", price: 360, mrp: 399, category: "Oils & Ghee", emoji: "🫙" },
  { id: "haldi-200g", name: "Haldi Powder (200 g)", unit: "200 g pack", price: 68, mrp: 78, category: "Spices & Masala", emoji: "🟡" },
  { id: "chilli-500g", name: "Red Chilli Powder (500 g)", unit: "500 g pack", price: 175, mrp: 198, category: "Spices & Masala", emoji: "🌶️" },
  { id: "jaggery-1kg", name: "Jaggery / Gud (1 kg)", unit: "1 kg block", price: 72, mrp: 85, category: "Daily Essentials", emoji: "🧱" },
  { id: "tea-dust-500g", name: "Tea Dust Premium (500 g)", unit: "500 g pack", price: 185, mrp: 210, category: "Daily Essentials", emoji: "🍵" },
];

const BLINKIT_CSS = `
  .am-shell {
    min-height: 100vh;
    background: #f4f6f8;
    color: #0f172a;
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    padding-bottom: 96px;
  }
  .am-header {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #e2e8f0;
  }
  .am-container {
    max-width: 1240px;
    margin: 0 auto;
    padding: 0 16px;
  }
  .am-topbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
  }
  .am-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .am-logo {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    background: #f8cb46;
    color: #0f172a;
    font-weight: 900;
    font-size: 16px;
    display: grid;
    place-items: center;
    box-shadow: 0 4px 12px rgba(248, 203, 70, 0.35);
  }
  .am-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .am-title {
    margin: 0;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .am-eta {
    background: #dcfce7;
    color: #166534;
    font-size: 11px;
    font-weight: 800;
    padding: 3px 8px;
    border-radius: 999px;
  }
  .am-sub {
    margin: 2px 0 0;
    font-size: 12px;
    color: #64748b;
  }
  .am-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .am-btn-ghost {
    border: 1px solid #cbd5e1;
    background: #fff;
    color: #0f172a;
    border-radius: 12px;
    padding: 9px 14px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
  }
  .am-btn-green {
    border: none;
    background: #0c831f;
    color: #fff;
    border-radius: 12px;
    padding: 9px 15px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
  }
  .am-btn-green:hover { background: #096b19; }
  .am-nav-band {
    border-top: 1px solid #f1f5f9;
    background: #fff;
    padding: 10px 0;
  }
  .am-search {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    border-radius: 12px;
    padding: 11px 14px;
    font-size: 14px;
    outline: none;
  }
  .am-search:focus {
    border-color: #0c831f;
    background: #fff;
  }
  .am-cats {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-top: 10px;
    padding-bottom: 2px;
  }
  .am-cat {
    flex: 0 0 auto;
    border: 1px solid #e2e8f0;
    background: #f1f5f9;
    color: #334155;
    border-radius: 999px;
    padding: 7px 14px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }
  .am-cat.active {
    background: #0c831f;
    border-color: #0c831f;
    color: #fff;
  }
  .am-hero {
    margin-top: 16px;
    border-radius: 20px;
    background: linear-gradient(120deg, #0c831f 0%, #15803d 55%, #f8cb46 165%);
    color: #fff;
    padding: 20px 22px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    box-shadow: 0 10px 24px rgba(12, 131, 31, 0.16);
  }
  .am-hero h2 { margin: 0; font-size: 20px; font-weight: 800; }
  .am-hero p { margin: 4px 0 0; font-size: 13px; opacity: 0.94; }
  .am-hero-pill {
    background: #f8cb46;
    color: #0f172a;
    font-weight: 900;
    font-size: 12px;
    padding: 8px 14px;
    border-radius: 12px;
  }
  .am-main {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(300px, 1fr);
    gap: 22px;
    margin-top: 20px;
    align-items: start;
  }
  @media (max-width: 960px) {
    .am-main { grid-template-columns: 1fr; }
  }
  .am-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }
  .am-section-head h2 { margin: 0; font-size: 17px; font-weight: 800; }
  .am-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
  @media (max-width: 700px) {
    .am-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  .am-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .am-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(15, 23, 42, 0.06);
  }
  .am-thumb {
    position: relative;
    height: 112px;
    border-radius: 14px;
    background: linear-gradient(145deg, #f0fdf4, #fefce8);
    display: grid;
    place-items: center;
    font-size: 48px;
    margin-bottom: 10px;
  }
  .am-badge {
    position: absolute;
    top: 8px;
    left: 8px;
    background: rgba(255, 255, 255, 0.94);
    color: #166534;
    font-size: 10px;
    font-weight: 800;
    padding: 2px 7px;
    border-radius: 6px;
    border: 1px solid #dcfce7;
  }
  .am-cat-label { font-size: 11px; font-weight: 700; color: #0c831f; }
  .am-prod-name { margin: 3px 0 2px; font-size: 14px; font-weight: 700; line-height: 1.3; }
  .am-unit { font-size: 12px; color: #64748b; }
  .am-price-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 12px;
  }
  .am-price { font-size: 14px; font-weight: 800; }
  .am-mrp { font-size: 11px; color: #94a3b8; text-decoration: line-through; margin-left: 5px; }
  .am-add-btn {
    border: 1px solid #0c831f;
    background: #f0fdf4;
    color: #0c831f;
    border-radius: 10px;
    padding: 6px 15px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .am-add-btn:hover { background: #0c831f; color: #fff; }
  .am-stepper {
    display: inline-flex;
    align-items: center;
    background: #0c831f;
    color: #fff;
    border-radius: 10px;
    overflow: hidden;
  }
  .am-stepper button {
    border: none;
    background: transparent;
    color: #fff;
    font-weight: 800;
    padding: 6px 10px;
    cursor: pointer;
  }
  .am-stepper span { font-size: 12px; font-weight: 800; min-width: 18px; text-align: center; }
  .am-cart {
    position: sticky;
    top: 128px;
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 10px 26px rgba(15, 23, 42, 0.06);
  }
  .am-cart-head {
    background: linear-gradient(90deg, #f0fdf4, #fefce8);
    padding: 14px 16px;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .am-cart-head h2 { margin: 0; font-size: 16px; font-weight: 800; }
  .am-meter {
    background: #f0fdf4;
    padding: 10px 16px;
    border-bottom: 1px solid #e2e8f0;
    font-size: 12px;
    font-weight: 700;
    color: #14532d;
  }
  .am-bar {
    height: 6px;
    background: #dcfce7;
    border-radius: 999px;
    margin-top: 6px;
    overflow: hidden;
  }
  .am-bar > div {
    height: 100%;
    background: #0c831f;
    border-radius: 999px;
    transition: width 0.25s ease;
  }
  .am-cart-items {
    max-height: 280px;
    overflow-y: auto;
    padding: 0 16px;
  }
  .am-cart-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 12px 0;
    border-bottom: 1px solid #f1f5f9;
  }
  .am-cart-empty { text-align: center; padding: 36px 12px; color: #64748b; font-size: 13px; }
  .am-form { padding: 14px 16px 18px; border-top: 1px solid #e2e8f0; display: grid; gap: 10px; }
  .am-bill { background: #f8fafc; border-radius: 12px; padding: 12px; font-size: 12px; display: grid; gap: 6px; }
  .am-bill-line { display: flex; justify-content: space-between; color: #475569; }
  .am-bill-total { display: flex; justify-content: space-between; font-size: 15px; font-weight: 900; color: #0f172a; border-top: 1px solid #e2e8f0; padding-top: 8px; }
  .am-input {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 10px 12px;
    font-size: 13px;
    font-family: inherit;
  }
  .am-submit {
    width: 100%;
    border: none;
    background: #0c831f;
    color: #fff;
    border-radius: 12px;
    padding: 13px 16px;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    justify-content: space-between;
    cursor: pointer;
  }
  .am-mobile-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    background: rgba(255, 255, 255, 0.96);
    border-top: 1px solid #e2e8f0;
    padding: 10px 14px;
    display: none;
  }
  @media (max-width: 960px) {
    .am-mobile-bar { display: block; }
  }
  .am-mobile-cta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0c831f;
    color: #fff;
    text-decoration: none;
    padding: 13px 16px;
    border-radius: 14px;
    font-size: 13px;
    font-weight: 800;
  }
`;

export default function App() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState({});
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
      if (!error && active && Array.isArray(data)) setOrders(data);
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCat = activeCategory === "all" || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, activeCategory]);

  const cartItems = useMemo(
    () =>
      PRODUCTS.filter((p) => (cart[p.id] || 0) > 0).map((p) => ({
        ...p,
        qty: cart[p.id],
      })),
    [cart]
  );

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
    <div className="am-shell">
      <style>{BLINKIT_CSS}</style>

      <header className="am-header">
        <div className="am-container">
          <div className="am-topbar">
            <div className="am-brand">
              <div className="am-logo">AM</div>
              <div>
                <div className="am-title-row">
                  <h1 className="am-title">Arbuda-Mart</h1>
                  <span className="am-eta">15 MINS</span>
                </div>
                <p className="am-sub">
                  Alugunoor, Karimnagar • Free delivery above ₹{FREE_DELIVERY_THRESHOLD}
                </p>
              </div>
            </div>

            <div className="am-actions">
              <button
                type="button"
                onClick={() => setShowOrders((v) => !v)}
                className="am-btn-ghost"
              >
                Orders ({orders.length})
              </button>
              <a href="#checkout-panel" className="am-btn-green">
                Cart ({itemCount})
              </a>
              <a href="/" style={{ textDecoration: 'none' }}>
  <Logo />
</a>
            </div>
          </div>
        </div>

        <div className="am-nav-band">
          <div className="am-container">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search rice, dal, oil, masala..."
              className="am-search"
            />
            <div className="am-cats">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`am-cat ${activeCategory === cat.id ? "active" : ""}`}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="am-container">
        <section className="am-hero">
          <div>
            <h2>Daily Kirana, Delivered Fast</h2>
            <p>Fresh staples, pulses, oils, and spices from your neighborhood store.</p>
          </div>
          <div className="am-hero-pill">FREE DELIVERY ₹{FREE_DELIVERY_THRESHOLD}+</div>
        </section>

        {showOrders && (
          <section
            style={{
              marginTop: 16,
              background: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: 18,
              padding: 16,
            }}
          >
            <div className="am-section-head">
              <h2>Recent Orders ({orders.length})</h2>
              <button
                type="button"
                onClick={() => setShowOrders(false)}
                className="am-btn-ghost"
              >
                Close
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="am-sub">No orders placed yet.</p>
            ) : (
              <div className="am-grid">
                {orders.map((o, idx) => (
                  <div
                    key={o.id || idx}
                    style={{
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: 12,
                      padding: 12,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                      <span>{o.customer_name || "Customer"}</span>
                      <span>₹{o.total}</span>
                    </div>
                    <div className="am-sub">{o.address}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <main className="am-main">
          <section>
            <div className="am-section-head">
              <h2>{activeCategory === "all" ? "Everyday Kirana" : activeCategory}</h2>
              <span className="am-sub">{filteredProducts.length} items</span>
            </div>

            <div className="am-grid">
              {filteredProducts.map((product) => {
                const qty = cart[product.id] || 0;
                return (
                  <article key={product.id} className="am-card">
                    <div>
                      <div className="am-thumb">
                        <span className="am-badge">15 MINS</span>
                        {product.emoji}
                      </div>
                      <div className="am-cat-label">{product.category}</div>
                      <h3 className="am-prod-name">{product.name}</h3>
                      <div className="am-unit">{product.unit}</div>
                    </div>

                    <div className="am-price-row">
                      <div>
                        <span className="am-price">₹{product.price}</span>
                        <span className="am-mrp">₹{product.mrp}</span>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(product.id)}
                          className="am-add-btn"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="am-stepper">
                          <button type="button" onClick={() => decItem(product.id)}>
                            -
                          </button>
                          <span>{qty}</span>
                          <button type="button" onClick={() => addItem(product.id)}>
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

          <aside id="checkout-panel" className="am-cart">
            <div className="am-cart-head">
              <h2>🛒 Cart ({itemCount})</h2>
              <span className="am-eta">15 MINS</span>
            </div>

            <div className="am-meter">
              <div>
                {subtotal > 0 && remainingForFree === 0
                  ? "Unlocked FREE delivery in Alugunoor!"
                  : `Add ₹${remainingForFree} more for FREE delivery`}
              </div>
              <div className="am-bar">
                <div style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="am-cart-items">
              {cartItems.length === 0 ? (
                <div className="am-cart-empty">
                  <div style={{ fontWeight: 700, color: "#334155" }}>Your cart is empty</div>
                  <div style={{ marginTop: 4 }}>Tap ADD on rice, dal, oil, or masala.</div>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="am-cart-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <div style={{ fontSize: 24 }}>{item.emoji}</div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {item.name}
                        </div>
                        <div className="am-unit">
                          {item.unit} • ₹{item.price * item.qty}
                        </div>
                      </div>
                    </div>

                    <div className="am-stepper">
                      <button type="button" onClick={() => decItem(item.id)}>
                        -
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => addItem(item.id)}>
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {lastOrder && (
              <div
                style={{
                  margin: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  color: "#14532d",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Order Confirmed ({lastOrder.id}) • Total ₹{lastOrder.total}
              </div>
            )}

            {errorMsg && (
              <div
                style={{
                  margin: 12,
                  padding: 12,
                  borderRadius: 12,
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#991b1b",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {errorMsg}
              </div>
            )}

            {cartItems.length > 0 && (
              <form onSubmit={handlePlaceOrder} className="am-form">
                <div className="am-bill">
                  <div className="am-bill-line">
                    <span>Item total</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="am-bill-line">
                    <span>Delivery charge</span>
                    <span style={{ color: deliveryFee === 0 ? "#0c831f" : undefined, fontWeight: 700 }}>
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="am-bill-total">
                    <span>To Pay</span>
                    <span>₹{total}</span>
                  </div>
                </div>

                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer name"
                  className="am-input"
                />
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile number (10 digits)"
                  className="am-input"
                />
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / street / landmark in Alugunoor or nearby"
                  className="am-input"
                />

                <button type="submit" disabled={submitting} className="am-submit">
                  <span>{submitting ? "Placing order..." : "Place Order"}</span>
                  <span>₹{total}</span>
                </button>
              </form>
            )}
          </aside>
        </main>
      </div>

      {itemCount > 0 && (
        <div className="am-mobile-bar">
          <a href="#checkout-panel" className="am-mobile-cta">
            <span>
              {itemCount} {itemCount === 1 ? "item" : "items"} • ₹{total}
            </span>
            <span>View Cart</span>
          </a>
        </div>
      )}
    </div>
  );
}
