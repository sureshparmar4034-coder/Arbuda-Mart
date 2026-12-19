import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const WHATSAPP_NUMBER = '918978961432'; // 91 + 10-digit WhatsApp number
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 30;
const ORDERS_STORAGE_KEY = 'arbuda_mart_orders_v1';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

const CATEGORIES = [
  'All',
  'Grains & Staples',
  'Pulses & Lentils',
  'Oils & Ghee',
  'Spices & Masala',
  'Daily Essentials',
];

const CATEGORY_ICONS = {
  All: '🛒',
  'Grains & Staples': '🌾',
  'Pulses & Lentils': '🫘',
  'Oils & Ghee': '🛢️',
  'Spices & Masala': '🌶️',
  'Daily Essentials': '🥛',
};

const PRODUCT_ICONS = {
  1: '🍚',
  2: '🌾',
  3: '🫘',
  4: '🫛',
  5: '🛢️',
  6: '🫙',
  7: '🟡',
  8: '🌶️',
  9: '🧱',
  10: '🍵',
};

const PRODUCTS = [
  { id: 1, name: 'Sona Masoori Rice (5 kg)', category: 'Grains & Staples', price: 295, unit: '5 kg bag' },
  { id: 2, name: 'Whole Wheat Chakki Atta (10 kg)', category: 'Grains & Staples', price: 430, unit: '10 kg bag' },
  { id: 3, name: 'Toor Dal Unpolished (1 kg)', category: 'Pulses & Lentils', price: 165, unit: '1 kg pack' },
  { id: 4, name: 'Moong Dal Split (1 kg)', category: 'Pulses & Lentils', price: 148, unit: '1 kg pack' },
  { id: 5, name: 'Groundnut Cooking Oil (1 L)', category: 'Oils & Ghee', price: 195, unit: '1 L pouch' },
  { id: 6, name: 'Desi Cow Ghee (500 ml)', category: 'Oils & Ghee', price: 360, unit: '500 ml jar' },
  { id: 7, name: 'Haldi Powder (200 g)', category: 'Spices & Masala', price: 68, unit: '200 g pack' },
  { id: 8, name: 'Red Chilli Powder (500 g)', category: 'Spices & Masala', price: 175, unit: '500 g pack' },
  { id: 9, name: 'Jaggery / Gud (1 kg)', category: 'Daily Essentials', price: 72, unit: '1 kg block' },
  { id: 10, name: 'Tea Dust Premium (500 g)', category: 'Daily Essentials', price: 185, unit: '500 g pack' },
];

function loadSavedOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildWhatsAppMessage(order) {
  const lines = [
    '*New Order - Arbuda-Mart*',
    `Order ID: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
    `Payment: ${order.paymentMode}`,
    `Status: ${order.status}`,
    '',
    '*Items:*',
    ...order.items.map(
      (item) => `- ${item.name} x ${item.qty} = ₹${item.price * item.qty}`
    ),
    '',
    `Subtotal: ₹${order.subtotal}`,
    `Delivery: ${order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}`,
    `*Total: ₹${order.total}*`,
  ];
  if (order.paymentId) {
    lines.push(`Razorpay Payment ID: ${order.paymentId}`);
  }
  return lines.join('\n');
}

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState(loadSavedOrders);
  const [showOrders, setShowOrders] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState('RAZORPAY');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, category]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );
  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const grandTotal = subtotal + deliveryFee;

  function addToCart(product) {
    setErrorMsg('');
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function updateQty(id, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function removeItem(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  async function saveAndSendOrder(order) {
    if (supabase) {
      try {
        await supabase.from('orders').insert({
          order_code: order.id,
          customer_name: order.customerName,
          phone: order.phone,
          address: order.address,
          payment_mode: order.paymentMode,
          items_json: order.items,
          subtotal: order.subtotal,
          delivery_fee: order.deliveryFee,
          total: order.total,
          status: order.status,
        });
      } catch {
        // Still proceed with local save and WhatsApp dispatch
      }
    }

    setOrders((prev) => [order, ...prev]);
    setLastOrder(order);
    setCart([]);

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      buildWhatsAppMessage(order)
    )}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setSubmitting(false);
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setErrorMsg('');
    const cleanPhone = phone.replace(/\D/g, '');

    if (cart.length === 0) {
      setErrorMsg('Your basket is empty. Add at least one item.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!address.trim()) {
      setErrorMsg('Please enter your house, street, or landmark.');
      return;
    }

    setSubmitting(true);
    const orderId = `ARB-${Date.now().toString().slice(-6)}`;
    const baseOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: cleanPhone,
      address: address.trim(),
      paymentMode,
      items: cart,
      subtotal,
      deliveryFee,
      total: grandTotal,
    };

    if (paymentMode === 'COD') {
      await saveAndSendOrder({ ...baseOrder, status: 'COD - Pending' });
      return;
    }

    if (!window.Razorpay || !RAZORPAY_KEY_ID) {
      setErrorMsg(
        'Razorpay is not configured. Add VITE_RAZORPAY_KEY_ID in Vercel and redeploy.'
      );
      setSubmitting(false);
      return;
    }

    const rzp = new window.Razorpay({
      key: RAZORPAY_KEY_ID,
      amount: grandTotal * 100,
      currency: 'INR',
      name: 'Arbuda-Mart',
      description: `Order ${orderId}`,
      prefill: {
        name: baseOrder.customerName,
        contact: baseOrder.phone,
      },
      theme: { color: '#0C831F' },
      handler: async (response) => {
        await saveAndSendOrder({
          ...baseOrder,
          paymentId: response.razorpay_payment_id,
          status: `Paid (${response.razorpay_payment_id})`,
        });
      },
      modal: {
        ondismiss: () => {
          setErrorMsg('Payment cancelled. Your basket is still saved.');
          setSubmitting(false);
        },
      },
    });
    rzp.open();
  }

  return (
    <div style={styles.page}>
      <header style={styles.topBar}>
        <div style={styles.topBarInner}>
          <div style={styles.brandGroup}>
            <div style={styles.brandBadge}>AM</div>
            <div>
              <h1 style={styles.title}>Arbuda-Mart</h1>
              <p style={styles.subtitle}>
                Alugunoor, Karimnagar •{' '}
                <span style={styles.freePill}>
                  Free delivery above ₹{FREE_DELIVERY_THRESHOLD}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            style={styles.ordersBtn}
            onClick={() => setShowOrders((v) => !v)}
          >
            Orders ({orders.length})
          </button>
        </div>

        <div style={styles.searchWrap}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍  Search rice, dal, oil, masala..."
            style={styles.search}
          />
        </div>

        <div style={styles.catStrip}>
          <div style={styles.cats}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{
                    ...styles.catBtn,
                    ...(active ? styles.catBtnActive : null),
                  }}
                >
                  <span>{CATEGORY_ICONS[cat]}</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div style={styles.container}>
        {showOrders && (
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <h2 style={styles.h2}>Recent Orders (This Device)</h2>
              <button
                type="button"
                style={styles.closeBtn}
                onClick={() => setShowOrders(false)}
              >
                Close
              </button>
            </div>
            {orders.length === 0 ? (
              <p style={styles.muted}>No orders placed on this browser yet.</p>
            ) : (
              orders.map((o) => (
                <div key={o.id} style={styles.orderCard}>
                  <div>
                    <strong>{o.id}</strong> • {o.paymentMode} • ₹{o.total} •{' '}
                    <span style={styles.statusTag}>{o.status}</span>
                  </div>
                  <div style={styles.muted}>
                    {o.customerName} ({o.phone}) — {o.address}
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        <main style={styles.layout}>
          <section style={styles.grid}>
            {filteredProducts.map((product) => {
              const inCart = cart.find((i) => i.id === product.id);
              return (
                <article key={product.id} style={styles.card}>
                  <div style={styles.thumbBox}>
                    <span style={styles.etaBadge}>⚡ 15 MINS</span>
                    <span style={styles.thumbEmoji}>
                      {PRODUCT_ICONS[product.id] || '🛍️'}
                    </span>
                  </div>
                  <div style={styles.catTag}>{product.category}</div>
                  <h3 style={styles.cardTitle}>{product.name}</h3>
                  <div style={styles.muted}>{product.unit}</div>
                  <div style={styles.cardFooter}>
                    <strong style={styles.price}>₹{product.price}</strong>
                    {inCart ? (
                      <div style={styles.qtyRowGreen}>
                        <button
                          type="button"
                          style={styles.qtyBtnGreen}
                          onClick={() => updateQty(product.id, -1)}
                        >
                          −
                        </button>
                        <span style={styles.qtyCount}>{inCart.qty}</span>
                        <button
                          type="button"
                          style={styles.qtyBtnGreen}
                          onClick={() => updateQty(product.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        style={styles.addBtn}
                        onClick={() => addToCart(product)}
                      >
                        ADD
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          <aside id="checkout-panel" style={styles.checkout}>
            <div style={styles.checkoutHead}>
              <h2 style={styles.h2}>Checkout</h2>
              <span style={styles.badgeCount}>{totalItems} item(s)</span>
            </div>

            {lastOrder && (
              <div style={styles.successBox}>
                Order <strong>{lastOrder.id}</strong> prepared for WhatsApp (₹
                {lastOrder.total}). If WhatsApp did not open, send your cart
                details to +{WHATSAPP_NUMBER}.
              </div>
            )}

            {cart.length === 0 ? (
              <p style={styles.emptyBox}>Your basket is currently empty.</p>
            ) : (
              <div style={styles.cartList}>
                {cart.map((item) => (
                  <div key={item.id} style={styles.cartRow}>
                    <div>
                      <div style={styles.cartName}>{item.name}</div>
                      <div style={styles.muted}>
                        ₹{item.price} each • ₹{item.price * item.qty}
                      </div>
                    </div>
                    <div style={styles.qtyRow}>
                      <button
                        type="button"
                        style={styles.qtyBtn}
                        onClick={() => updateQty(item.id, -1)}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        style={styles.qtyBtn}
                        onClick={() => updateQty(item.id, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        style={styles.removeBtn}
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}

                {amountForFreeDelivery > 0 && (
                  <div style={styles.hint}>
                    Add ₹{amountForFreeDelivery} more for free delivery.
                  </div>
                )}

                <div style={styles.summary}>
                  <div style={styles.summaryRow}>
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Delivery</span>
                    <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                  </div>
                  <div style={styles.summaryTotal}>
                    <span>Total</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handlePlaceOrder} style={styles.form}>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name"
                style={styles.input}
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile number (10 digits)"
                style={styles.input}
              />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / street / landmark in Alugunoor or nearby"
                rows={3}
                style={styles.input}
              />

              <div style={styles.paymentCol}>
                <label
                  style={{
                    ...styles.payCard,
                    ...(paymentMode === 'RAZORPAY' ? styles.payCardActive : null),
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === 'RAZORPAY'}
                    onChange={() => setPaymentMode('RAZORPAY')}
                  />
                  <span>Razorpay (Online)</span>
                </label>
                <label
                  style={{
                    ...styles.payCard,
                    ...(paymentMode === 'COD' ? styles.payCardActive : null),
                  }}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === 'COD'}
                    onChange={() => setPaymentMode('COD')}
                  />
                  <span>Cash on Delivery</span>
                </label>
              </div>

              {errorMsg && <div style={styles.errorBox}>{errorMsg}</div>}

              <button
                type="submit"
                disabled={submitting}
                style={styles.submitBtn}
              >
                {submitting
                  ? 'Processing...'
                  : paymentMode === 'COD'
                    ? `Place COD Order • ₹${grandTotal}`
                    : `Pay with Razorpay • ₹${grandTotal}`}
              </button>
            </form>
          </aside>
        </main>
      </div>

      {totalItems > 0 && (
        <a href="#checkout-panel" style={styles.floatingBar}>
          <span>
            {totalItems} item(s) • ₹{grandTotal}
          </span>
          <span>View Cart →</span>
        </a>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F4F6FB',
    color: '#1F1F1F',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    paddingBottom: '84px',
  },
  topBar: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: '#F8CB46',
    borderBottom: '1px solid #E5B82C',
    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
  },
  topBarInner: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '12px 16px 8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  brandBadge: {
    backgroundColor: '#0C831F',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: '0.9rem',
    padding: '8px 10px',
    borderRadius: '10px',
  },
  title: { margin: 0, fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em' },
  subtitle: { margin: '2px 0 0', color: '#262626', fontSize: '0.82rem', fontWeight: 500 },
  freePill: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    padding: '2px 8px',
    borderRadius: '999px',
    fontWeight: 700,
  },
  ordersBtn: {
    padding: '8px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(0,0,0,0.12)',
    background: '#FFFFFF',
    color: '#1F1F1F',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  searchWrap: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 16px 10px',
  },
  search: {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid rgba(0,0,0,0.12)',
    backgroundColor: '#FFFFFF',
    fontSize: '0.92rem',
    boxSizing: 'border-box',
    outline: 'none',
  },
  catStrip: {
    backgroundColor: '#FFFFFF',
    borderTop: '1px solid #E8EBF0',
  },
  cats: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '10px 16px',
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
  },
  catBtn: {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 13px',
    borderRadius: '999px',
    border: '1px solid #E2E8F0',
    background: '#F4F6FB',
    color: '#1F1F1F',
    cursor: 'pointer',
    fontSize: '0.83rem',
    fontWeight: 600,
  },
  catBtnActive: {
    background: '#0C831F',
    color: '#FFFFFF',
    borderColor: '#0C831F',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '18px 16px',
  },
  panel: {
    background: '#FFFFFF',
    border: '1px solid #E8EBF0',
    borderRadius: '16px',
    padding: '16px',
    marginBottom: '18px',
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  closeBtn: {
    border: '1px solid #E2E8F0',
    background: '#F8FAFC',
    borderRadius: '8px',
    padding: '5px 10px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  orderCard: {
    padding: '10px 0',
    borderTop: '1px solid #F1F5F9',
    fontSize: '0.9rem',
  },
  statusTag: {
    color: '#0C831F',
    fontWeight: 600,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
    gap: '18px',
    alignItems: 'start',
  },
  grid: {
    gridColumn: 'span 2',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
    gap: '14px',
  },
  card: {
    background: '#FFFFFF',
    border: '1px solid #E8EBF0',
    borderRadius: '16px',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
  },
  thumbBox: {
    position: 'relative',
    height: '92px',
    borderRadius: '12px',
    backgroundColor: '#F4F6FB',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '4px',
  },
  etaBadge: {
    position: 'absolute',
    top: '7px',
    left: '7px',
    backgroundColor: '#EEF8F0',
    color: '#0C831F',
    fontSize: '0.68rem',
    fontWeight: 800,
    padding: '2px 6px',
    borderRadius: '6px',
  },
  thumbEmoji: { fontSize: '2.1rem' },
  catTag: { fontSize: '0.72rem', color: '#64748B', fontWeight: 600 },
  cardTitle: { margin: 0, fontSize: '0.92rem', fontWeight: 700, lineHeight: 1.3 },
  muted: { color: '#64748B', fontSize: '0.8rem' },
  cardFooter: {
    marginTop: 'auto',
    paddingTop: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: { fontSize: '0.98rem', fontWeight: 800 },
  addBtn: {
    padding: '6px 16px',
    borderRadius: '9px',
    border: '1px solid #0C831F',
    background: '#F3FBF4',
    color: '#0C831F',
    cursor: 'pointer',
    fontWeight: 800,
    fontSize: '0.78rem',
  },
  qtyRowGreen: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#0C831F',
    color: '#FFFFFF',
    borderRadius: '9px',
    overflow: 'hidden',
  },
  qtyBtnGreen: {
    border: 'none',
    background: 'transparent',
    color: '#FFFFFF',
    padding: '5px 9px',
    cursor: 'pointer',
    fontWeight: 800,
  },
  qtyCount: { fontSize: '0.82rem', fontWeight: 800, padding: '0 4px' },
  checkout: {
    background: '#FFFFFF',
    border: '1px solid #E8EBF0',
    borderRadius: '16px',
    padding: '16px',
    position: 'sticky',
    top: '148px',
  },
  checkoutHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '10px',
    borderBottom: '1px solid #F1F5F9',
  },
  badgeCount: { fontSize: '0.8rem', fontWeight: 700, color: '#64748B' },
  h2: { margin: 0, fontSize: '1.1rem', fontWeight: 800 },
  emptyBox: {
    background: '#F4F6FB',
    color: '#64748B',
    fontSize: '0.86rem',
    textAlign: 'center',
    padding: '14px',
    borderRadius: '12px',
    marginTop: '12px',
  },
  cartList: { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' },
  cartRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    borderBottom: '1px solid #F1F5F9',
    paddingBottom: '8px',
  },
  cartName: { fontSize: '0.88rem', fontWeight: 700 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: '6px' },
  qtyBtn: {
    width: '26px',
    height: '26px',
    borderRadius: '7px',
    border: '1px solid #CBD5E1',
    background: '#F8FAFC',
    cursor: 'pointer',
    fontWeight: 700,
  },
  removeBtn: {
    border: 'none',
    background: 'transparent',
    color: '#DC2626',
    cursor: 'pointer',
    fontSize: '0.78rem',
    fontWeight: 600,
  },
  hint: {
    fontSize: '0.82rem',
    color: '#92400E',
    background: '#FEF3C7',
    padding: '8px 10px',
    borderRadius: '10px',
    fontWeight: 600,
  },
  summary: { display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.9rem' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', color: '#475569' },
  summaryTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontWeight: 800,
    fontSize: '1rem',
    paddingTop: '6px',
    borderTop: '1px solid #F1F5F9',
  },
  form: { marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #CBD5E1',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    fontSize: '0.9rem',
  },
  paymentCol: { display: 'flex', flexDirection: 'column', gap: '8px' },
  payCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  payCardActive: {
    borderColor: '#0C831F',
    backgroundColor: '#F3FBF4',
  },
  errorBox: {
    background: '#FEE2E2',
    color: '#991B1B',
    padding: '9px 11px',
    borderRadius: '10px',
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  successBox: {
    background: '#DCFCE7',
    color: '#166534',
    padding: '10px 12px',
    borderRadius: '10px',
    fontSize: '0.85rem',
    marginTop: '10px',
    fontWeight: 600,
  },
  submitBtn: {
    padding: '12px',
    borderRadius: '12px',
    border: 'none',
    background: '#0C831F',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: '0.92rem',
    cursor: 'pointer',
  },
  floatingBar: {
    position: 'fixed',
    bottom: '14px',
    left: '14px',
    right: '14px',
    zIndex: 30,
    backgroundColor: '#0C831F',
    color: '#FFFFFF',
    padding: '13px 16px',
    borderRadius: '14px',
    textDecoration: 'none',
    fontWeight: 800,
    fontSize: '0.92rem',
    display: 'flex',
    justifyContent: 'space-between',
    boxShadow: '0 8px 20px rgba(12, 131, 31, 0.35)',
  },
};
