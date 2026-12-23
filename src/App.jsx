import { useState, useEffect } from 'react'
import './App.css'

const products = [
  { id: 1, name: "Organic Tomatoes", cat: "Vegetables", price: 40, emoji: "🍅" },
  { id: 2, name: "Fresh Spinach", cat: "Vegetables", price: 25, emoji: "🥬" },
  { id: 3, name: "Bananas", cat: "Fruits", price: 35, emoji: "🍌" },
  { id: 4, name: "Apples (1kg)", cat: "Fruits", price: 120, emoji: "🍎" },
  { id: 5, name: "Farm Eggs (12)", cat: "Dairy & Eggs", price: 80, emoji: "🥚" },
  { id: 6, name: "Organic Milk (1L)", cat: "Dairy & Eggs", price: 60, emoji: "🥛" },
  { id: 7, name: "Whole Wheat Bread", cat: "Bakery", price: 45, emoji: "🍞" },
  { id: 8, name: "Basmati Rice (1kg)", cat: "Staples", price: 110, emoji: "🍚" },
  { id: 9, name: "Fresh Carrots", cat: "Vegetables", price: 30, emoji: "🥕" },
  { id: 10, name: "Oranges (1kg)", cat: "Fruits", price: 90, emoji: "🍊" },
  { id: 11, name: "Paneer (250g)", cat: "Dairy & Eggs", price: 85, emoji: "🧀" },
  { id: 12, name: "Honey (500g)", cat: "Organic", price: 220, emoji: "🍯" },
]

function App() {
  const [page, setPage] = useState('home')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('fb_cart')) || [])
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('fb_user')) || null)

  /* ===== AUTH PAGE STATE ===== */
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', pass: '' })

  useEffect(() => {
    localStorage.setItem('fb_cart', JSON.stringify(cart))
  }, [cart])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0)

  /* ================= AUTH LOGIC ================= */
  const handleAuth = () => {
    const users = JSON.parse(localStorage.getItem('fb_users')) || []
    if (isRegister) {
      if (!form.name || !form.email || !form.pass) { alert('Fill all fields!'); return }
      if (users.find(u => u.email === form.email)) { alert('Email already registered!'); return }
      users.push(form)
      localStorage.setItem('fb_users', JSON.stringify(users))
      alert('Registered successfully! ✅ Please login.')
      setIsRegister(false)
    } else {
      const user = users.find(u => u.email === form.email && u.pass === form.pass)
      if (!user) { alert('Invalid email or password!'); return }
      localStorage.setItem('fb_user', JSON.stringify(user))
      setCurrentUser(user)
      alert(`Welcome, ${user.name}! 👋`)
    }
    setForm({ name: '', email: '', pass: '' })
  }

  /* ============================================================ */
  /*  NOT LOGGED IN → FULL SCREEN LOGIN / REGISTER PAGE FIRST     */
  /* ============================================================ */
  if (!currentUser) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">🥬 Fresh<span>Basket</span></div>
          <p className="auth-tagline">Grocery & Organic Products</p>
          <h2>{isRegister ? 'Create Account' : 'Welcome Back!'}</h2>

          {isRegister && (
            <input type="text" placeholder="Full Name"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          )}
          <input type="email" placeholder="Email"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Password"
            value={form.pass} onChange={e => setForm({ ...form, pass: e.target.value })} />

          <button className="btn auth-btn" onClick={handleAuth}>
            {isRegister ? 'Register 📝' : 'Login 🔐'}
          </button>

          <p className="switch">
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <a onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Login here' : 'Register here'}
            </a>
          </p>
        </div>
      </div>
    )
  }

  /* ============================================================ */
  /*  LOGGED IN → MAIN WEBSITE                                    */
  /* ============================================================ */

  /* ---------- CART ---------- */
  const addToCart = (id) => {
    setCart(prev => {
      const item = prev.find(i => i.id === id)
      if (item) return prev.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...products.find(p => p.id === id), qty: 1 }]
    })
    alert('Added to cart ✅')
  }

  const changeQty = (id, delta) => {
    setCart(prev => prev
      .map(i => i.id === id ? { ...i, qty: i.qty + delta } : i)
      .filter(i => i.qty > 0))
  }

  const removeItem = (id) => setCart(prev => prev.filter(i => i.id !== id))

  const checkout = () => {
    if (cart.length === 0) { alert('Cart empty!'); return }
    alert(`Order placed successfully! 🎉\nThank you, ${currentUser.name}!`)
    setCart([])
    setPage('home')
  }

  const logout = () => {
    if (confirm('Logout?')) {
      localStorage.removeItem('fb_user')
      setCurrentUser(null)
    }
  }

  return (
    <>
      {/* ===== HEADER ===== */}
      <header>
        <div className="logo">🥬 Fresh<span>Basket</span></div>
        <p>Grocery & Organic Products</p>
      </header>

      {/* ===== NAVBAR ===== */}
      <nav>
        <a className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>Home</a>
        <a className={page === 'products' ? 'active' : ''} onClick={() => setPage('products')}>Products</a>
        <a className={page === 'about' ? 'active' : ''} onClick={() => setPage('about')}>About</a>
        <a className={page === 'cart' ? 'active cart-link' : 'cart-link'} onClick={() => setPage('cart')}>
          Cart 🛒<span className="cart-count">{cartCount}</span>
        </a>
        <a onClick={logout}>Logout</a>
        <span className="user-badge">👤 {currentUser.name}</span>
      </nav>

      {/* ===== HOME ===== */}
      {page === 'home' && (
        <div className="page home-page">
          <h1>Welcome to FreshBasket, {currentUser.name}! 🌿</h1>
          <p>Fresh & Organic products, straight from farm to your home.</p>
          <button className="btn" onClick={() => setPage('products')}>Shop Now 🛍️</button>
          <div className="features">
            <div className="feature-card"><div className="icon">🚚</div><h3>Fast Delivery</h3><p>Same-day delivery to your doorstep.</p></div>
            <div className="feature-card"><div className="icon">🌱</div><h3>100% Organic</h3><p>Pure organic products, no chemicals.</p></div>
            <div className="feature-card"><div className="icon">💰</div><h3>Best Prices</h3><p>Farm-fresh prices, directly from farmers.</p></div>
          </div>
        </div>
      )}

      {/* ===== PRODUCTS ===== */}
      {page === 'products' && (
        <div className="page">
          <h2 className="section-title">Our Products 🛒</h2>
          <div className="product-grid">
            {products.map(p => (
              <div className="product-card" key={p.id}>
                <div className="img">{p.emoji}</div>
                <div className="info">
                  <h3>{p.name}</h3>
                  <div className="cat">{p.cat}</div>
                  <div className="price">₹{p.price}</div>
                  <button className="btn" onClick={() => addToCart(p.id)}>Add to Cart 🛒</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== ABOUT ===== */}
      {page === 'about' && (
        <div className="page about-page">
          <h2 className="section-title">About Us 🌿</h2>
          <p>FreshBasket is your trusted online grocery store delivering fresh, organic fruits, vegetables, and daily essentials directly from local farms to your home.</p>
          <p>Our mission is to provide healthy, chemical-free food at affordable prices while supporting local farmers.</p>
        </div>
      )}

      {/* ===== CART ===== */}
      {page === 'cart' && (
        <div className="page">
          <h2 className="section-title">Your Cart 🛒</h2>
          {cart.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty 🛒</p>
              <button className="btn" onClick={() => setPage('products')}>Shop Now</button>
            </div>
          ) : (
            <>
              {cart.map(i => (
                <div className="cart-item" key={i.id}>
                  <div><b>{i.emoji} {i.name}</b> — ₹{i.price} × {i.qty}</div>
                  <div className="qty">
                    <button onClick={() => changeQty(i.id, -1)}>−</button>
                    <button onClick={() => changeQty(i.id, 1)}>+</button>
                    <button className="remove" onClick={() => removeItem(i.id)}>✖</button>
                  </div>
                  <div><b>₹{i.price * i.qty}</b></div>
                </div>
              ))}
              <div className="cart-total">Total: ₹{cartTotal}</div>
              <div className="checkout-btn"><button className="btn" onClick={checkout}>Place Order ✅</button></div>
            </>
          )}
        </div>
      )}

      <footer>© 2026 FreshBasket — Fresh & Organic, Always 🌿</footer>
    </>
  )
}

export default App