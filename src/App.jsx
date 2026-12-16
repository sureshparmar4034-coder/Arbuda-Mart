import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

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

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    paddingBottom: '48px',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    backgroundColor: '#065f46',
    color: '#ffffff',
    padding: '14px 16px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
  },
  headerInner: {
    maxWidth: '760px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  title: { margin: 0, fontSize: '18px', fontWeight: 700 },
  subtitle: { margin: '2px 0 0', fontSize: '12px', color: '#d1fae5' },
  toggleBtn: {
    backgroundColor: '#047857',
    color: '#ffffff',
    border: '1px solid rgba(255,255,255,0.25)',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  container: {
    maxWidth: '760px',
    margin: '0 auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  noticeAmber: {
    backgroundColor: '#fffbeb',
    border: '1px solid #fde68a',
    color: '#92400e',
    borderRadius: '12px',
    padding: '10px 14px',
    fontSize: '12px',
  },
  noticeGreen: {
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    color: '#065f46',
    borderRadius: '12px',
    padding: '12px 14px',
    fontSize: '14px',
    fontWeight: 600,
  },
  searchInput: {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  categoryRow: { display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' },
  catBtn: (active) => ({
    flexShrink: 0,
    padding: '7px 13px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    border: active ? '1px solid #047857' : '1px solid #e2e8f0',
    backgroundColor: active ? '#047857' : '#ffffff',
    color: active ? '#ffffff' : '#334155',
  }),
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '12px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    padding: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  addBtn: {
    backgroundColor: '#047857',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  qtyBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '8px',
    padding: '4px 8px',
  },
  qtyBtn: {
    width: '24px',
    height: '24px',
    borderRadius: '6px',
    border: '1px solid #6ee7b7',
    backgroundColor: '#ffffff',
    color: '#065f46',
    fontWeight: 700,
    cursor: 'pointer',
  },
  formCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  submitBtn: (disabled) => ({
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: disabled ? '#94a3b8' : '#047857',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 700,
    cursor: disabled ? 'not-allowed' : 'pointer',
  }),
};

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    if (!error && Array.isArray(data)) {
      setOrders(data);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = !query || item.name.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const updateQty = (productId, delta) => {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      const updated = { ...prev };
      if (nextQty <= 0) {
        delete updated[productId];
      } else {
        updated[productId] = nextQty;
      }
      return updated;
    });
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = PRODUCTS.find((p) => p.id === Number(id));
        return product ? { ...product, qty, subtotal: product.price * qty } : null;
      })
      .filter(Boolean);
  }, [cart]);

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems]
  );
  const deliveryFee = totalAmount === 0 || totalAmount >= 500 ? 0 : 25;
  const grandTotal = totalAmount + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setStatusMessage('');

    if (cartItems.length === 0) {
      setStatusMessage('Please add at least one item to your basket.');
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const digitsOnlyPhone = cleanPhone.replace(/\D/g, '');
    const cleanAddress = address.trim();

    if (!cleanName || !cleanPhone || !cleanAddress) {
      setStatusMessage('Please enter your name, phone number, and delivery address.');
      return;
    }

    if (digitsOnlyPhone.length < 10) {
      setStatusMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    const payload = {
      customer_name: cleanName,
      phone: digitsOnlyPhone.slice(-10),
      address: cleanAddress,
      payment_method: paymentMethod,
      total: grandTotal,
      items_summary: cartItems.map((i) => `${i.name} x${i.qty}`).join(', '),
      status: 'New',
    };

    const localOrder = {
      ...payload,
      id: `SKK-${Date.now().toString().slice(-6)}`,
      created_at: new Date().toISOString(),
    };

    const paymentNote =
      paymentMethod === 'UPI'
        ? `Order placed! Pay ₹${grandTotal} via UPI upon confirmation or delivery.`
        : `Order placed with Cash on Delivery (₹${grandTotal}).`;

    try {
      if (supabase) {
        const { error } = await supabase.from('orders').insert([payload]);
        if (error) throw error;
        await loadOrders();
      } else {
        setOrders((prev) => [localOrder, ...prev]);
      }
      setCart({});
      setCustomerName('');
      setPhone('');
      setAddress('');
      setStatusMessage(paymentNote);
    } catch {
      setOrders((prev) => [localOrder, ...prev]);
      setCart({});
      setStatusMessage(
        `${paymentNote} Saved locally — check your Supabase table or API keys if cloud sync is needed.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <h1 style={styles.title}>Shree Krishna Kiranam</h1>
            <p style={styles.subtitle}>
              Alugunoor, Karimnagar • Free delivery above ₹500
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOrders((prev) => !prev)}
            style={styles.toggleBtn}
          >
            {showOrders ? 'Storefront' : `Orders (${orders.length})`}
          </button>
        </div>
      </header>

      <main style={styles.container}>
        {!supabase && (
          <div style={styles.noticeAmber}>
            Starter mode active — add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> in your environment variables to
            store orders in Supabase.
          </div>
        )}

        {statusMessage && <div style={styles.noticeGreen}>{statusMessage}</div>}

        {showOrders ? (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <h2 style={{ margin: 0, fontSize: '16px' }}>Recent Orders</h2>
            {orders.length === 0 ? (
              <div
                style={{
                  ...styles.card,
                  justifyContent: 'center',
                  color: '#64748b',
                  fontSize: '14px',
                }}
              >
                No orders yet. Add items and place a test order from the storefront.
              </div>
            ) : (
              orders.map((order, idx) => (
                <div
                  key={order.id || idx}
                  style={{
                    ...styles.card,
                    flexDirection: 'column',
                    alignItems: 'stretch',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '14px',
                    }}
                  >
                    <span>{order.customer_name}</span>
                    <span style={{ color: '#047857' }}>₹{order.total}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>
                    {order.phone} • {order.payment_method}
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>
                    {order.address}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#0f172a',
                      marginTop: '4px',
                    }}
                  >
                    {order.items_summary || order.items}
                  </div>
                </div>
              ))
            )}
          </section>
        ) : (
          <>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rice, dal, oil, masala..."
                style={styles.searchInput}
              />
              <div style={styles.categoryRow}>
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    style={styles.catBtn(selectedCategory === category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </section>

            <section style={styles.grid}>
              {filteredProducts.map((product) => {
                const qty = cart[product.id] || 0;
                return (
                  <div key={product.id} style={styles.card}>
                    <div>
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#047857',
                        }}
                      >
                        {product.category}
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: 700,
                          marginTop: '2px',
                        }}
                      >
                        {product.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {product.unit}
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: 700,
                          marginTop: '6px',
                        }}
                      >
                        ₹{product.price}
                      </div>
                    </div>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, 1)}
                        style={styles.addBtn}
                      >
                        Add
                      </button>
                    ) : (
                      <div style={styles.qtyBox}>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, -1)}
                          style={styles.qtyBtn}
                        >
                          -
                        </button>
                        <span
                          style={{
                            fontSize: '13px',
                            fontWeight: 700,
                            minWidth: '16px',
                            textAlign: 'center',
                          }}
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, 1)}
                          style={{
                            ...styles.qtyBtn,
                            backgroundColor: '#047857',
                            color: '#fff',
                            borderColor: '#047857',
                          }}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>

            <form onSubmit={handlePlaceOrder} style={styles.formCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #f1f5f9',
                  paddingBottom: '8px',
                }}
              >
                <h2 style={{ margin: 0, fontSize: '16px' }}>Checkout</h2>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {cartItems.reduce((sum, item) => sum + item.qty, 0)} item(s)
                </span>
              </div>

              {cartItems.length === 0 ? (
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                  Your basket is currently empty.
                </p>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '13px',
                  }}
                >
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      style={{ display: 'flex', justifyContent: 'space-between' }}
                    >
                      <span>
                        {item.name} × {item.qty}
                      </span>
                      <strong>₹{item.subtotal}</strong>
                    </div>
                  ))}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: '#64748b',
                      paddingTop: '4px',
                    }}
                  >
                    <span>Delivery</span>
                    <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      paddingTop: '6px',
                      borderTop: '1px solid #f1f5f9',
                    }}
                  >
                    <span>Total Payable</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '10px',
                }}
              >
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
                  placeholder="Mobile number"
                  style={styles.input}
                />
              </div>

              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / street / landmark in Alugunoor or nearby"
                style={styles.input}
              />

              <div style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Cash on Delivery
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === 'UPI'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  UPI
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={styles.submitBtn(submitting)}
              >
                {submitting ? 'Placing Order...' : `Place Order • ₹${grandTotal}`}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
