import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const WHATSAPP_NUMBER = '918978961432'; // Replace with 91 + 10-digit WhatsApp number
const UPI_ID = '8978961432@ybl'; // Replace with your merchant UPI ID // Replace with your merchant UPI ID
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
    `*New Order - Arbuda-Mart*`,
    `Order ID: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
    `Payment: ${order.paymentMode}`,
    ``,
    `*Items:*`,
    ...order.items.map(
      (item) => `- ${item.name} x ${item.qty} = ₹${item.price * item.qty}`
    ),
    ``,
    `Subtotal: ₹${order.subtotal}`,
    `Delivery: ${order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}`,
    `*Total: ₹${order.total}*`,
  ];
  if (order.paymentMode === 'UPI') {
    lines.push(`UPI ID Paid To: ${UPI_ID}`);
  }
  return lines.join('\n');
}

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]); // { id, name, price, unit, qty }
  const [orders, setOrders] = useState(loadSavedOrders);
  const [showOrders, setShowOrders] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMode, setPaymentMode] = useState('COD');
  const [copiedUpi, setCopiedUpi] = useState(false);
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

  async function handleCopyUpi() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setErrorMsg(`Copy UPI ID manually: ${UPI_ID}`);
    }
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
    const order = {
      id: `ARB-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: cleanPhone,
      address: address.trim(),
      paymentMode,
      items: cart,
      subtotal,
      deliveryFee,
      total: grandTotal,
      status: 'New',
    };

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

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Arbuda-Mart</h1>
          <p style={styles.subtitle}>
            Alugunoor, Karimnagar • Free delivery above ₹{FREE_DELIVERY_THRESHOLD}
          </p>
        </div>
        <button
          type="button"
          style={styles.ordersBtn}
          onClick={() => setShowOrders((v) => !v)}
        >
          Orders ({orders.length})
        </button>
      </header>

      {showOrders && (
        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <h2 style={styles.h2}>Recent Orders (This Device)</h2>
            <button type="button" onClick={() => setShowOrders(false)}>
              Close
            </button>
          </div>
          {orders.length === 0 ? (
            <p style={styles.muted}>No orders placed on this browser yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} style={styles.orderCard}>
                <div>
                  <strong>{o.id}</strong> • {o.paymentMode} • ₹{o.total}
                </div>
                <div style={styles.muted}>
                  {o.customerName} ({o.phone}) — {o.address}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      <div style={styles.controls}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search rice, dal, oil, masala..."
          style={styles.search}
        />
        <div style={styles.cats}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                ...styles.catBtn,
                ...(category === cat ? styles.catBtnActive : null),
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main style={styles.layout}>
        <section style={styles.grid}>
          {filteredProducts.map((product) => {
            const inCart = cart.find((i) => i.id === product.id);
            return (
              <article key={product.id} style={styles.card}>
                <div style={styles.catTag}>{product.category}</div>
                <h3 style={styles.cardTitle}>{product.name}</h3>
                <div style={styles.muted}>{product.unit}</div>
                <div style={styles.cardFooter}>
                  <strong style={styles.price}>₹{product.price}</strong>
                  {inCart ? (
                    <div style={styles.qtyRow}>
                      <button
                        type="button"
                        style={styles.qtyBtn}
                        onClick={() => updateQty(product.id, -1)}
                      >
                        -
                      </button>
                      <span>{inCart.qty}</span>
                      <button
                        type="button"
                        style={styles.qtyBtn}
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
                      Add
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        <aside style={styles.checkout}>
          <h2 style={styles.h2}>Checkout</h2>
          <div style={styles.muted}>{totalItems} item(s)</div>

          {lastOrder && (
            <div style={styles.successBox}>
              Order <strong>{lastOrder.id}</strong> prepared for WhatsApp (₹
              {lastOrder.total}). If WhatsApp did not open, send your cart
              details to +{WHATSAPP_NUMBER}.
            </div>
          )}

          {cart.length === 0 ? (
            <p style={styles.muted}>Your basket is currently empty.</p>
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
                      -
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
                <div>Subtotal: ₹{subtotal}</div>
                <div>
                  Delivery: {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </div>
                <strong>Total: ₹{grandTotal}</strong>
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

            <div style={styles.paymentRow}>
              <label>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMode === 'COD'}
                  onChange={() => setPaymentMode('COD')}
                />{' '}
                Cash on Delivery
              </label>
              <label>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMode === 'UPI'}
                  onChange={() => setPaymentMode('UPI')}
                />{' '}
                UPI
              </label>
            </div>

            {paymentMode === 'UPI' && (
  <div style={styles.upiBox}>
    <a
      href={`phonepe://pay?pa=${encodeURIComponent(UPI_ID)}&pn=Arbuda%20Mart&am=${grandTotal || 0}&cu=INR`}
      style={{ display: 'block', textAlign: 'center', background: '#5f259f', color: '#fff', fontWeight: 700, padding: '10px', borderRadius: '8px', textDecoration: 'none' }}
    >
      Open PhonePe (₹{grandTotal || 0})
    </a>
    <a
      href={`tez://upi/pay?pa=${encodeURIComponent(UPI_ID)}&pn=Arbuda%20Mart&am=${grandTotal || 0}&cu=INR`}
      style={{ display: 'block', textAlign: 'center', background: '#1a73e8', color: '#fff', fontWeight: 700, padding: '10px', borderRadius: '8px', textDecoration: 'none' }}
    >
      Open GPay (₹{grandTotal || 0})
    </a>
    <a
      href={`upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=Arbuda%20Mart&am=${grandTotal || 0}&cu=INR&tn=Order%20Arbuda%20Mart`}
      style={{ display: 'block', textAlign: 'center', background: '#16a34a', color: '#fff', fontWeight: 700, padding: '10px', borderRadius: '8px', textDecoration: 'none' }}
    >
      Other UPI Apps (₹{grandTotal || 0})
    </a>
  </div>
)}

            {errorMsg && <div style={styles.errorBox}>{errorMsg}</div>}

            <button
              type="submit"
              disabled={submitting}
              style={styles.submitBtn}
            >
              {submitting
                ? 'Preparing Order...'
                : `Place Order • ₹${grandTotal}`}
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '16px',
    maxWidth: '1120px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  title: { margin: 0, fontSize: '1.6rem' },
  subtitle: { margin: '4px 0 0', color: '#475569', fontSize: '0.9rem' },
  ordersBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    background: '#fff',
    cursor: 'pointer',
  },
  panel: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '14px',
    marginBottom: '16px',
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  orderCard: {
    padding: '8px 0',
    borderTop: '1px solid #f1f5f9',
    fontSize: '0.9rem',
  },
  controls: { marginBottom: '16px' },
  search: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    marginBottom: '10px',
    boxSizing: 'border-box',
  },
  cats: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  catBtn: {
    padding: '6px 12px',
    borderRadius: '999px',
    border: '1px solid #cbd5e1',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  catBtnActive: {
    background: '#0f172a',
    color: '#fff',
    borderColor: '#0f172a',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
    gap: '16px',
    alignItems: 'start',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '12px',
  },
  card: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  catTag: { fontSize: '0.75rem', color: '#0284c7', fontWeight: 600 },
  cardTitle: { margin: 0, fontSize: '1rem' },
  cardFooter: {
    marginTop: 'auto',
    paddingTop: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: { fontSize: '1.05rem' },
  addBtn: {
    padding: '6px 14px',
    borderRadius: '8px',
    border: 'none',
    background: '#16a34a',
    color: '#fff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  checkout: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '16px',
  },
  h2: { margin: 0, fontSize: '1.15rem' },
  muted: { color: '#64748b', fontSize: '0.85rem' },
  cartList: { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' },
  cartRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '8px',
  },
  cartName: { fontSize: '0.92rem', fontWeight: 600 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: '6px' },
  qtyBtn: {
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    cursor: 'pointer',
  },
  removeBtn: {
    border: 'none',
    background: 'transparent',
    color: '#dc2626',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  hint: { fontSize: '0.85rem', color: '#b45309', background: '#fef3c7', padding: '8px', borderRadius: '8px' },
  summary: { display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.95rem' },
  form: { marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  paymentRow: { display: 'flex', gap: '16px', fontSize: '0.9rem' },
  upiBox: {
    background: '#f1f5f9',
    borderRadius: '8px',
    padding: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '0.88rem',
  },
  errorBox: {
    background: '#fee2e2',
    color: '#991b1b',
    padding: '8px 10px',
    borderRadius: '8px',
    fontSize: '0.88rem',
  },
  successBox: {
    background: '#dcfce7',
    color: '#166534',
    padding: '10px',
    borderRadius: '8px',
    fontSize: '0.88rem',
    marginTop: '10px',
  },
  submitBtn: {
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: '#0f172a',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
