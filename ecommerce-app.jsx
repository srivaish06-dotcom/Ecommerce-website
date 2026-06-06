import { useState, useEffect, useReducer, createContext, useContext } from "react";

const AuthContext = createContext(null);
const CartContext = createContext(null);

const USERS = [
  { id: 1, username: "admin", password: "admin123", role: "admin", name: "Admin User" },
  { id: 2, username: "user", password: "user123", role: "user", name: "John Doe" },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: "Wireless Headphones", price: 2499, category: "Electronics", stock: 15, image: "🎧", description: "Premium noise-cancelling wireless headphones with 30hr battery." },
  { id: 2, name: "Running Shoes", price: 3999, category: "Footwear", stock: 8, image: "👟", description: "Lightweight breathable running shoes for all terrains." },
  { id: 3, name: "Mechanical Keyboard", price: 5499, category: "Electronics", stock: 5, image: "⌨️", description: "RGB mechanical keyboard with tactile brown switches." },
  { id: 4, name: "Coffee Maker", price: 1899, category: "Appliances", stock: 12, image: "☕", description: "Programmable drip coffee maker with 12-cup capacity." },
  { id: 5, name: "Yoga Mat", price: 899, category: "Fitness", stock: 20, image: "🧘", description: "Eco-friendly non-slip yoga mat, 6mm thick." },
  { id: 6, name: "Smart Watch", price: 8999, category: "Electronics", stock: 7, image: "⌚", description: "Health tracking smartwatch with GPS and heart rate monitor." },
  { id: 7, name: "Backpack", price: 1499, category: "Accessories", stock: 18, image: "🎒", description: "Waterproof 30L hiking backpack with laptop compartment." },
  { id: 8, name: "Sunglasses", price: 1299, category: "Accessories", stock: 14, image: "🕶️", description: "UV400 polarized sunglasses for outdoor activities." },
];

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const exists = state.find(i => i.id === action.product.id);
      if (exists) return state.map(i => i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...state, { ...action.product, qty: 1 }];
    }
    case "REMOVE": return state.filter(i => i.id !== action.id);
    case "UPDATE_QTY": return state.map(i => i.id === action.id ? { ...i, qty: action.qty } : i);
    case "CLEAR": return [];
    default: return state;
  }
}

const STATUS_COLORS = {
  "Pending": "#f59e0b",
  "Processing": "#3b82f6",
  "Shipped": "#8b5cf6",
  "Delivered": "#10b981",
  "Cancelled": "#ef4444",
};

const STATUS_FLOW = ["Pending", "Processing", "Shipped", "Delivered"];

export default function App() {
  const [auth, setAuth] = useState(null);
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState([
    { id: "ORD-001", userId: 2, items: [{ name: "Yoga Mat", qty: 2, price: 899 }], total: 1798, status: "Shipped", date: "2026-05-28", address: "Chennai, TN" },
    { id: "ORD-002", userId: 2, items: [{ name: "Coffee Maker", qty: 1, price: 1899 }], total: 1899, status: "Delivered", date: "2026-05-20", address: "Dharmapuri, TN" },
  ]);

  const login = (username, password) => {
    const u = USERS.find(u => u.username === username && u.password === password);
    if (u) { setAuth(u); setPage("home"); return true; }
    return false;
  };
  const logout = () => { setAuth(null); setPage("home"); dispatch({ type: "CLEAR" }); };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      <CartContext.Provider value={{ cart, dispatch }}>
        <div style={{ fontFamily: "'Segoe UI', sans-serif", minHeight: "100vh", background: "#f8fafc", color: "#1e293b" }}>
          <Navbar page={page} setPage={setPage} />
          <main style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px 40px" }}>
            {page === "home" && <ProductCatalog setPage={setPage} products={products} />}
            {page === "cart" && <Cart setPage={setPage} orders={orders} setOrders={setOrders} />}
            {page === "orders" && <Orders orders={orders} setOrders={setOrders} />}
            {page === "login" && <LoginPage setPage={setPage} />}
            {page === "admin" && auth?.role === "admin" && <AdminPanel products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} />}
            {page === "admin" && auth?.role !== "admin" && <div style={{ textAlign: "center", padding: 60, color: "#ef4444", fontSize: 18 }}>⛔ Access Denied</div>}
          </main>
        </div>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}

function Navbar({ page, setPage }) {
  const { auth, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  return (
    <nav style={{ background: "#1e293b", color: "#fff", padding: "0 20px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", minHeight: 56 }}>
      <span onClick={() => setPage("home")} style={{ fontWeight: 700, fontSize: 20, cursor: "pointer", color: "#60a5fa", marginRight: 8 }}>🛒 ShopEasy</span>
      <NavBtn active={page === "home"} onClick={() => setPage("home")}>Home</NavBtn>
      {auth && <NavBtn active={page === "orders"} onClick={() => setPage("orders")}>My Orders</NavBtn>}
      {auth?.role === "admin" && <NavBtn active={page === "admin"} onClick={() => setPage("admin")}>Admin Panel</NavBtn>}
      <div style={{ flex: 1 }} />
      <NavBtn active={page === "cart"} onClick={() => setPage("cart")}>
        Cart {totalItems > 0 && <span style={{ background: "#ef4444", borderRadius: 99, padding: "1px 7px", fontSize: 11, marginLeft: 4 }}>{totalItems}</span>}
      </NavBtn>
      {auth ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, opacity: 0.8 }}>👤 {auth.name}</span>
          <button onClick={logout} style={{ background: "#ef4444", border: "none", color: "#fff", borderRadius: 6, padding: "5px 12px", cursor: "pointer", fontSize: 13 }}>Logout</button>
        </div>
      ) : (
        <NavBtn active={page === "login"} onClick={() => setPage("login")}>Login</NavBtn>
      )}
    </nav>
  );
}

function NavBtn({ children, active, onClick }) {
  return (
    <button onClick={onClick} style={{ background: active ? "#3b82f6" : "transparent", color: "#fff", border: "none", padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontSize: 14, fontWeight: active ? 600 : 400 }}>
      {children}
    </button>
  );
}

function ProductCatalog({ setPage, products }) {
  const { dispatch } = useContext(CartContext);
  const { auth } = useContext(AuthContext);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [toast, setToast] = useState("");

  const categories = ["All", ...new Set(products.map(p => p.category))];
  let filtered = products.filter(p =>
    (category === "All" || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === "asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sort === "desc") filtered = [...filtered].sort((a, b) => b.price - a.price);

  const addToCart = (p) => {
    if (!auth) { setPage("login"); return; }
    dispatch({ type: "ADD", product: p });
    setToast(`${p.name} added to cart!`);
    setTimeout(() => setToast(""), 2000);
  };

  return (
    <div>
      {toast && <div style={{ position: "fixed", top: 70, right: 20, background: "#10b981", color: "#fff", padding: "10px 20px", borderRadius: 8, zIndex: 999, fontWeight: 600 }}>{toast}</div>}
      <div style={{ padding: "24px 0 16px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search products..." style={{ flex: 1, minWidth: 180, padding: "9px 14px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14, outline: "none" }} />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}>
          <option value="default">Sort: Default</option>
          <option value="asc">Price: Low → High</option>
          <option value="desc">Price: High → Low</option>
        </select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 18 }}>
        {filtered.map(p => (
          <div key={p.id} style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden", transition: "box-shadow 0.2s" }}>
            <div style={{ background: "#f1f5f9", textAlign: "center", fontSize: 60, padding: "24px 0" }}>{p.image}</div>
            <div style={{ padding: "14px 16px" }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>{p.category}</div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10, lineHeight: 1.4 }}>{p.description}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: 17, color: "#1d4ed8" }}>₹{p.price.toLocaleString()}</span>
                <span style={{ fontSize: 11, color: p.stock > 5 ? "#10b981" : "#f59e0b" }}>Stock: {p.stock}</span>
              </div>
              <button onClick={() => addToCart(p)} disabled={p.stock === 0}
                style={{ width: "100%", marginTop: 10, padding: "9px 0", background: p.stock === 0 ? "#e2e8f0" : "#1d4ed8", color: p.stock === 0 ? "#94a3b8" : "#fff", border: "none", borderRadius: 7, fontWeight: 600, fontSize: 14, cursor: p.stock === 0 ? "not-allowed" : "pointer" }}>
                {p.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && <div style={{ textAlign: "center", padding: 60, color: "#94a3b8" }}>No products found.</div>}
    </div>
  );
}

function Cart({ setPage, orders, setOrders }) {
  const { cart, dispatch } = useContext(CartContext);
  const { auth } = useContext(AuthContext);
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({ name: auth?.name || "", phone: "", street: "", city: "Dharmapuri", state: "Tamil Nadu", pincode: "" });
  const [payment, setPayment] = useState("cod");
  const [ordered, setOrdered] = useState(false);
  const [orderId, setOrderId] = useState("");

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 2000 ? 0 : 99;
  const total = subtotal + shipping;

  const placeOrder = () => {
    if (!auth) { setPage("login"); return; }
    const id = "ORD-" + String(orders.length + 1 + Math.floor(Math.random() * 100)).padStart(3, "0");
    const newOrder = {
      id, userId: auth.id,
      items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      total, status: "Pending",
      date: new Date().toISOString().split("T")[0],
      address: `${address.city}, ${address.state}`,
      fullAddress: address,
      payment,
    };
    setOrders([...orders, newOrder]);
    dispatch({ type: "CLEAR" });
    setOrdered(true);
    setOrderId(id);
  };

  if (ordered) return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: 64 }}>✅</div>
      <h2 style={{ color: "#10b981", marginTop: 16 }}>Order Placed Successfully!</h2>
      <p style={{ color: "#64748b" }}>Order ID: <strong>{orderId}</strong></p>
      <p style={{ color: "#64748b" }}>Estimated delivery: 3-5 business days</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20 }}>
        <button onClick={() => { setOrdered(false); setStep(1); setPage("orders"); }} style={btnStyle("#1d4ed8")}>Track Order</button>
        <button onClick={() => { setOrdered(false); setStep(1); setPage("home"); }} style={btnStyle("#64748b")}>Continue Shopping</button>
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div style={{ textAlign: "center", padding: "60px 20px" }}>
      <div style={{ fontSize: 60 }}>🛒</div>
      <h3 style={{ color: "#64748b", marginTop: 16 }}>Your cart is empty</h3>
      <button onClick={() => setPage("home")} style={btnStyle("#1d4ed8")}>Shop Now</button>
    </div>
  );

  return (
    <div style={{ paddingTop: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {["Cart", "Address", "Payment", "Review"].map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: "center", padding: "8px 4px", borderRadius: 8, background: step === i + 1 ? "#1d4ed8" : step > i + 1 ? "#10b981" : "#e2e8f0", color: step >= i + 1 ? "#fff" : "#64748b", fontSize: 13, fontWeight: 600, cursor: step > i + 1 ? "pointer" : "default" }}
            onClick={() => step > i + 1 && setStep(i + 1)}>
            {step > i + 1 ? "✓ " : ""}{s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div>
          {cart.map(item => (
            <div key={item.id} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: "14px 16px", marginBottom: 10, display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 36 }}>{item.image}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div style={{ color: "#1d4ed8", fontWeight: 700 }}>₹{item.price.toLocaleString()}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => item.qty > 1 ? dispatch({ type: "UPDATE_QTY", id: item.id, qty: item.qty - 1 }) : dispatch({ type: "REMOVE", id: item.id })} style={qtyBtn}>-</button>
                <span style={{ fontWeight: 600, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                <button onClick={() => dispatch({ type: "UPDATE_QTY", id: item.id, qty: item.qty + 1 })} style={qtyBtn}>+</button>
              </div>
              <div style={{ fontWeight: 700, minWidth: 80, textAlign: "right" }}>₹{(item.price * item.qty).toLocaleString()}</div>
              <button onClick={() => dispatch({ type: "REMOVE", id: item.id })} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 18 }}>✕</button>
            </div>
          ))}
          <SummaryBox subtotal={subtotal} shipping={shipping} total={total} />
          <button onClick={() => auth ? setStep(2) : setPage("login")} style={{ ...btnStyle("#1d4ed8"), marginTop: 16, width: "100%" }}>Proceed to Address →</button>
        </div>
      )}

      {step === 2 && (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 24 }}>
          <h3 style={{ margin: "0 0 20px" }}>Delivery Address</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["Full Name", "name"], ["Phone", "phone"], ["Street", "street", true], ["City", "city"], ["State", "state"], ["Pincode", "pincode"]].map(([label, key, full]) => (
              <div key={key} style={{ gridColumn: full ? "1/-1" : "auto" }}>
                <label style={{ fontSize: 13, color: "#64748b", display: "block", marginBottom: 4 }}>{label}</label>
                <input value={address[key]} onChange={e => setAddress({ ...address, [key]: e.target.value })}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: 14, boxSizing: "border-box" }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button onClick={() => setStep(1)} style={btnStyle("#64748b")}>← Back</button>
            <button onClick={() => setStep(3)} disabled={!address.name || !address.phone || !address.street || !address.pincode}
              style={{ ...btnStyle("#1d4ed8"), flex: 1, opacity: (!address.name || !address.phone || !address.street || !address.pincode) ? 0.5 : 1 }}>Continue to Payment →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 24 }}>
          <h3 style={{ margin: "0 0 20px" }}>Payment Method</h3>
          {[["cod", "💵", "Cash on Delivery", "Pay when your order arrives"], ["upi", "📱", "UPI / Net Banking", "PhonePe, GPay, Paytm etc."], ["card", "💳", "Credit / Debit Card", "Visa, Mastercard, RuPay"]].map(([val, icon, title, sub]) => (
            <div key={val} onClick={() => setPayment(val)}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 10, border: `2px solid ${payment === val ? "#1d4ed8" : "#e2e8f0"}`, background: payment === val ? "#eff6ff" : "#fff", marginBottom: 10, cursor: "pointer" }}>
              <span style={{ fontSize: 28 }}>{icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{title}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{sub}</div>
              </div>
              {payment === val && <span style={{ marginLeft: "auto", color: "#1d4ed8", fontSize: 20 }}>✓</span>}
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button onClick={() => setStep(2)} style={btnStyle("#64748b")}>← Back</button>
            <button onClick={() => setStep(4)} style={{ ...btnStyle("#1d4ed8"), flex: 1 }}>Review Order →</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 20, marginBottom: 14 }}>
            <h3 style={{ margin: "0 0 14px" }}>Order Summary</h3>
            {cart.map(i => <div key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f1f5f9", fontSize: 14 }}>
              <span>{i.name} × {i.qty}</span><span style={{ fontWeight: 600 }}>₹{(i.price * i.qty).toLocaleString()}</span>
            </div>)}
            <SummaryBox subtotal={subtotal} shipping={shipping} total={total} />
          </div>
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 20, marginBottom: 14, fontSize: 14 }}>
            <strong>📍 Delivery to:</strong> {address.name}, {address.street}, {address.city}, {address.state} - {address.pincode}<br />
            <strong>📞 Phone:</strong> {address.phone}<br />
            <strong>💳 Payment:</strong> {payment === "cod" ? "Cash on Delivery" : payment === "upi" ? "UPI / Net Banking" : "Card"}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStep(3)} style={btnStyle("#64748b")}>← Back</button>
            <button onClick={placeOrder} style={{ ...btnStyle("#10b981"), flex: 1, fontSize: 16, fontWeight: 700 }}>✅ Place Order — ₹{total.toLocaleString()}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryBox({ subtotal, shipping, total }) {
  return (
    <div style={{ background: "#f8fafc", borderRadius: 10, padding: 16, marginTop: 14 }}>
      <Row label="Subtotal" val={`₹${subtotal.toLocaleString()}`} />
      <Row label="Shipping" val={shipping === 0 ? "FREE" : `₹${shipping}`} valColor={shipping === 0 ? "#10b981" : undefined} />
      {shipping === 0 && <div style={{ fontSize: 12, color: "#10b981", marginBottom: 6 }}>🎉 Free shipping on orders above ₹2,000!</div>}
      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
        <strong>Total</strong><strong style={{ fontSize: 18, color: "#1d4ed8" }}>₹{total.toLocaleString()}</strong>
      </div>
    </div>
  );
}

function Row({ label, val, valColor }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
      <span style={{ color: "#64748b" }}>{label}</span>
      <span style={{ color: valColor || "#1e293b" }}>{val}</span>
    </div>
  );
}

function Orders({ orders, setOrders }) {
  const { auth } = useContext(AuthContext);
  const userOrders = orders.filter(o => o.userId === auth?.id).sort((a, b) => b.id.localeCompare(a.id));

  return (
    <div style={{ paddingTop: 24 }}>
      <h2 style={{ marginBottom: 20 }}>My Orders ({userOrders.length})</h2>
      {userOrders.length === 0 && <div style={{ textAlign: "center", padding: 60, color: "#94a3b8" }}>No orders yet.</div>}
      {userOrders.map(order => <OrderCard key={order.id} order={order} />)}
    </div>
  );
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const statusIdx = STATUS_FLOW.indexOf(order.status);
  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 20, marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{order.id}</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>{order.date} · {order.items.length} item(s) · {order.address}</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ background: STATUS_COLORS[order.status] + "22", color: STATUS_COLORS[order.status], borderRadius: 99, padding: "4px 14px", fontSize: 13, fontWeight: 700 }}>{order.status}</span>
          <button onClick={() => setExpanded(!expanded)} style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontSize: 13 }}>{expanded ? "Hide ▲" : "Details ▼"}</button>
        </div>
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 0, position: "relative" }}>
        {STATUS_FLOW.map((s, i) => (
          <div key={s} style={{ flex: 1, textAlign: "center", position: "relative" }}>
            {i < STATUS_FLOW.length - 1 && <div style={{ position: "absolute", top: 10, left: "50%", width: "100%", height: 3, background: i < statusIdx ? STATUS_COLORS[order.status] : "#e2e8f0", zIndex: 0 }} />}
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: i <= statusIdx ? STATUS_COLORS[order.status] : "#e2e8f0", margin: "0 auto", position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", fontWeight: 700 }}>
              {i < statusIdx ? "✓" : i === statusIdx ? "●" : ""}
            </div>
            <div style={{ fontSize: 11, marginTop: 5, color: i <= statusIdx ? STATUS_COLORS[order.status] : "#94a3b8", fontWeight: i === statusIdx ? 700 : 400 }}>{s}</div>
          </div>
        ))}
      </div>

      {expanded && (
        <div style={{ marginTop: 16, borderTop: "1px solid #f1f5f9", paddingTop: 14 }}>
          {order.items.map((it, idx) => (
            <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "4px 0" }}>
              <span>{it.name} × {it.qty}</span>
              <span>₹{(it.price * it.qty).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #e2e8f0", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
            <span>Total</span><span style={{ color: "#1d4ed8" }}>₹{order.total.toLocaleString()}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPanel({ products, setProducts, orders, setOrders }) {
  const [tab, setTab] = useState("orders");
  const [editProduct, setEditProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: "", price: "", category: "", stock: "", image: "📦", description: "" });
  const [showAdd, setShowAdd] = useState(false);

  const updateOrderStatus = (id, status) => setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
  const deleteProduct = (id) => setProducts(products.filter(p => p.id !== id));
  const saveProduct = () => {
    if (editProduct) {
      setProducts(products.map(p => p.id === editProduct.id ? editProduct : p));
      setEditProduct(null);
    } else {
      setProducts([...products, { ...newProduct, id: Date.now(), price: Number(newProduct.price), stock: Number(newProduct.stock) }]);
      setNewProduct({ name: "", price: "", category: "", stock: "", image: "📦", description: "" });
      setShowAdd(false);
    }
  };

  const stats = {
    totalOrders: orders.length,
    revenue: orders.filter(o => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0),
    pending: orders.filter(o => o.status === "Pending").length,
    products: products.length,
  };

  return (
    <div style={{ paddingTop: 24 }}>
      <h2 style={{ marginBottom: 16 }}>🛠 Admin Panel</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
        {[["📦 Total Orders", stats.totalOrders, "#3b82f6"], ["💰 Revenue", "₹" + stats.revenue.toLocaleString(), "#10b981"], ["⏳ Pending", stats.pending, "#f59e0b"], ["🛒 Products", stats.products, "#8b5cf6"]].map(([label, val, color]) => (
          <div key={label} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: 16 }}>
            <div style={{ fontSize: 13, color: "#64748b" }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["orders", "products"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 20px", borderRadius: 8, border: "none", background: tab === t ? "#1d4ed8" : "#e2e8f0", color: tab === t ? "#fff" : "#64748b", fontWeight: 600, cursor: "pointer", textTransform: "capitalize" }}>{t}</button>
        ))}
      </div>

      {tab === "orders" && (
        <div>
          {orders.sort((a, b) => b.id.localeCompare(a.id)).map(order => (
            <div key={order.id} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: 16, marginBottom: 10, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ fontWeight: 700 }}>{order.id}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{order.date} · ₹{order.total.toLocaleString()} · {order.address}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{order.items.map(i => `${i.name}×${i.qty}`).join(", ")}</div>
              </div>
              <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)}
                style={{ padding: "6px 10px", borderRadius: 7, border: `2px solid ${STATUS_COLORS[order.status]}`, color: STATUS_COLORS[order.status], fontWeight: 700, fontSize: 13, background: STATUS_COLORS[order.status] + "11" }}>
                {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div>
          <button onClick={() => setShowAdd(!showAdd)} style={{ ...btnStyle("#10b981"), marginBottom: 14 }}>+ Add Product</button>
          {(showAdd || editProduct) && (
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: 20, marginBottom: 16 }}>
              <h4 style={{ margin: "0 0 14px" }}>{editProduct ? "Edit Product" : "Add New Product"}</h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Name", "name"], ["Price (₹)", "price"], ["Category", "category"], ["Stock", "stock"], ["Emoji Icon", "image"]].map(([label, key]) => (
                  <div key={key}>
                    <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 3 }}>{label}</label>
                    <input value={editProduct ? editProduct[key] : newProduct[key]}
                      onChange={e => editProduct ? setEditProduct({ ...editProduct, [key]: key === "price" || key === "stock" ? Number(e.target.value) : e.target.value }) : setNewProduct({ ...newProduct, [key]: e.target.value })}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: 13, boxSizing: "border-box" }} />
                  </div>
                ))}
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 3 }}>Description</label>
                  <textarea value={editProduct ? editProduct.description : newProduct.description}
                    onChange={e => editProduct ? setEditProduct({ ...editProduct, description: e.target.value }) : setNewProduct({ ...newProduct, description: e.target.value })}
                    rows={2} style={{ width: "100%", padding: "8px 10px", borderRadius: 7, border: "1px solid #cbd5e1", fontSize: 13, boxSizing: "border-box", resize: "vertical" }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button onClick={saveProduct} style={btnStyle("#1d4ed8")}>Save</button>
                <button onClick={() => { setEditProduct(null); setShowAdd(false); }} style={btnStyle("#64748b")}>Cancel</button>
              </div>
            </div>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {products.map(p => (
              <div key={p.id} style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: 14 }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{p.image}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{p.category} · Stock: {p.stock}</div>
                <div style={{ fontWeight: 700, color: "#1d4ed8", marginTop: 4 }}>₹{p.price.toLocaleString()}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => { setEditProduct(p); setShowAdd(false); }} style={{ flex: 1, padding: "6px 0", background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Edit</button>
                  <button onClick={() => deleteProduct(p.id)} style={{ flex: 1, padding: "6px 0", background: "#fef2f2", color: "#ef4444", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LoginPage({ setPage }) {
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      const ok = login(form.username, form.password);
      if (!ok) setError("Invalid credentials. Try admin/admin123 or user/user123");
      setLoading(false);
    }, 600);
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: 50 }}>
      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: 36, width: "100%", maxWidth: 380 }}>
        <h2 style={{ textAlign: "center", marginBottom: 6 }}>Welcome Back 👋</h2>
        <p style={{ textAlign: "center", color: "#64748b", marginBottom: 28, fontSize: 14 }}>Login to ShopEasy</p>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[["admin", "admin123", "🛠 Admin"], ["user", "user123", "👤 User"]].map(([u, p, label]) => (
            <button key={u} onClick={() => setForm({ username: u, password: p })}
              style={{ flex: 1, padding: "8px 0", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 8, cursor: "pointer", fontSize: 12, color: "#64748b" }}>
              {label}<br /><span style={{ fontSize: 10, opacity: 0.7 }}>click to fill</span>
            </button>
          ))}
        </div>
        {["username", "password"].map(key => (
          <div key={key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, color: "#64748b", display: "block", marginBottom: 5, textTransform: "capitalize" }}>{key}</label>
            <input value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} type={key === "password" ? "password" : "text"}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 15, boxSizing: "border-box" }} />
          </div>
        ))}
        {error && <div style={{ color: "#ef4444", fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
        <button onClick={handleLogin} disabled={loading} style={{ ...btnStyle("#1d4ed8"), width: "100%", fontSize: 16, padding: "12px 0", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
}

const btnStyle = (bg) => ({ background: bg, color: "#fff", border: "none", padding: "9px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 });
const qtyBtn = { width: 28, height: 28, borderRadius: 6, border: "1px solid #cbd5e1", background: "#f1f5f9", cursor: "pointer", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" };
