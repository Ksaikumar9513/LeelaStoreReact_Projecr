import { useState, useEffect } from "react";
import "./../../node_modules/bootstrap/dist/css/bootstrap.css";
import "./App.css";
import ProductCard from "./ProductCard";
import initialProducts from "./product.js";

function App() {
  // Main Product State (stores initial + API loaded products)
  const [productList, setProductList] = useState(initialProducts);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  // Cart State
  const [cartitem, setcartitem] = useState(() => {
    const cartData = localStorage.getItem("cartItem");
    return cartData ? JSON.parse(cartData) : [];
  });

  useEffect(() => {
    localStorage.setItem("cartItem", JSON.stringify(cartitem));
  }, [cartitem]);

  // Wishlist State
  const [wishlist, setwishlist] = useState(() => {
    const wishlistData = localStorage.getItem("wishlist");
    return wishlistData ? JSON.parse(wishlistData) : [];
  });

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Toast Notification State
  const [toast, setToast] = useState({ show: false, message: "" });

  function triggerToast(msg) {
    setToast({ show: true, message: msg });
    setTimeout(() => {
      setToast({ show: false, message: "" });
    }, 2500);
  }

  // Filter, Search, Category & Price Slider State
  const [Search, setsearch] = useState("");
  const [SelectBrand, setselectBrand] = useState("All");
  const [selectCategory, setSelectCategory] = useState("All Categories");
  const [maxPrice, setMaxPrice] = useState(400000);
  const [sort, setsort] = useState("");
  const [isDark, setisDark] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [showDealsOnly, setShowDealsOnly] = useState(false);

  // Selected Product Detail Modal State
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Auth / Registration State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState("signin"); // "signin" or "register"
  const [user, setUser] = useState(null); // Registered / Logged in user info
  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [authMessage, setAuthMessage] = useState("");

  // Orders History & Cancellation State
  const [ordersHistory, setOrdersHistory] = useState([
    {
      orderId: "ORD-892341",
      date: "2026-07-20",
      totalAmount: 144900,
      paymentMethod: "UPI (GPay)",
      status: "Order Confirmed 🚚",
      isCancelled: false,
      items: [{ name: "Apple iPhone 16 Pro Max", quantity: 1, price: 144900 }],
    },
  ]);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  function handleCancelOrder(orderIdToCancel) {
    setOrdersHistory((prev) =>
      prev.map((ord) =>
        ord.orderId === orderIdToCancel
          ? { ...ord, status: "Cancelled ❌", isCancelled: true }
          : ord,
      ),
    );
    if (lastOrderDetails && lastOrderDetails.orderId === orderIdToCancel) {
      setLastOrderDetails((prev) =>
        prev ? { ...prev, status: "Cancelled ❌", isCancelled: true } : null,
      );
    }
    triggerToast(`🚫 Order #${orderIdToCancel} cancelled. Refund initiated!`);
  }

  // Modals State
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Payment Checkout Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1); // 1: Address, 2: Payment, 3: Success
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [upiId, setUpiId] = useState("");
  const [shippingAddress, setShippingAddress] = useState({
    fullName: "Alex Kumar",
    email: "alex@example.com",
    address: "123 Tech Park Road, Hitech City",
    city: "Hyderabad",
    pincode: "500081",
    phone: "+91 98765 43210",
  });
  const [lastOrderDetails, setLastOrderDetails] = useState(null);

  // AI Chatbot Assistant State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "👋 Hi! I'm LeelaAI, your shopping assistant. How can I help you today? Ask me for recommendations, deals, or payment & order cancellation support!",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);

  // Fetch FakeStore API products on component mount
  useEffect(() => {
    async function fetchApiProducts() {
      try {
        setIsLoadingApi(true);
        const res = await fetch("https://fakestoreapi.com/products");
        if (res.ok) {
          const apiData = await res.json();
          const formattedApiProducts = apiData.map((item, idx) => {
            const inrPrice = Math.round(item.price * 80);
            const origPrice = Math.round(inrPrice * 1.25);
            const discountPct = Math.round(
              ((origPrice - inrPrice) / origPrice) * 100,
            );

            const brandList = [
              "Apple",
              "Samsung",
              "Sony",
              "Dell",
              "LG",
              "Nike",
              "Adidas",
              "Fjallraven",
            ];
            const brandName = brandList[idx % brandList.length];

            return {
              id: item.id + 200,
              name: item.title,
              price: inrPrice.toString(),
              originalPrice: origPrice.toString(),
              discount: `${discountPct}% OFF`,
              rating: item.rating ? item.rating.rate.toString() : "4.5",
              image: item.image,
              isBestSeller: item.rating && item.rating.rate >= 4.5,
              brand: brandName,
              category: item.category
                ? item.category.charAt(0).toUpperCase() + item.category.slice(1)
                : "Electronics",
              description:
                item.description ||
                "High quality product with premium craftsmanship and sleek design.",
            };
          });

          setProductList((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const newItems = formattedApiProducts.filter(
              (item) => !existingIds.has(item.id),
            );
            return [...prev, ...newItems];
          });
        }
      } catch (err) {
        console.warn(
          "FakeStore API load failed, using local clean product dataset:",
          err,
        );
      } finally {
        setIsLoadingApi(false);
      }
    }

    fetchApiProducts();
  }, []);

  // Dynamically extract all unique brands and categories
  const allBrands = ["All", ...new Set(productList.map((p) => p.brand))];
  const allCategories = [
    "All Categories",
    ...new Set(productList.map((p) => p.category || "Electronics")),
  ];

  // Cart Functions
  function addToCart(prod) {
    const exsitingItem = cartitem.find((item) => item.id === prod.id);
    if (exsitingItem) {
      setcartitem(
        cartitem.map((item) =>
          item.id === prod.id ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    } else {
      setcartitem([...cartitem, { ...prod, quantity: 1 }]);
    }
    triggerToast(`🛒 Added "${prod.name.slice(0, 22)}..." to Cart!`);
  }

  function removeFromCart(productId) {
    const exsitingItem = cartitem.find((item) => item.id === productId);
    if (exsitingItem && exsitingItem.quantity > 1) {
      setcartitem(
        cartitem.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        ),
      );
    } else {
      setcartitem(cartitem.filter((item) => item.id !== productId));
    }
  }

  function deleteFromCart(productId) {
    setcartitem(cartitem.filter((item) => item.id !== productId));
  }

  const cartCount = cartitem.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartitem.reduce(
    (total, item) => total + item.quantity * Number(item.price),
    0,
  );

  // Wishlist Functions
  function tooglewishlist(ProductID) {
    const item = productList.find((p) => p.id === ProductID);
    if (wishlist.includes(ProductID)) {
      setwishlist(wishlist.filter((id) => id !== ProductID));
      triggerToast(`💔 Removed from Wishlist`);
    } else {
      setwishlist([...wishlist, ProductID]);
      triggerToast(
        `❤️ Added "${item?.name?.slice(0, 20) || "Item"}..." to Wishlist!`,
      );
    }
  }

  const wishlistProducts = productList.filter((p) => wishlist.includes(p.id));

  function addAllWishlistToCart() {
    wishlistProducts.forEach((prod) => {
      addToCart(prod);
    });
    triggerToast("🛒 Moved all Wishlist items to Cart!");
  }

  // Sidebar Controls
  function openCart() {
    setIsWishlistOpen(false);
    setIsCartOpen(!isCartOpen);
  }

  function openWishlist() {
    setIsCartOpen(false);
    setIsWishlistOpen(!isWishlistOpen);
  }

  function closeAllSidebars() {
    setIsCartOpen(false);
    setIsWishlistOpen(false);
  }

  // Navbar Action Handlers
  function scrollToProducts() {
    setShowDealsOnly(false);
    setselectBrand("All");
    setSelectCategory("All Categories");
    const el = document.getElementById("products-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function handleDealsClick() {
    setShowDealsOnly(true);
    const el = document.getElementById("products-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  // Auth / Registration Handlers
  function handleRegisterSubmit(e) {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) {
      setAuthMessage("❌ Passwords do not match!");
      return;
    }
    const newUser = {
      name: registerForm.fullName,
      email: registerForm.email,
      phone: registerForm.phone,
    };
    setUser(newUser);
    setAuthMessage("✅ Registration successful! Welcome to LeelaStore.");
    triggerToast(`🎉 Welcome ${newUser.name}! Registered successfully.`);
    setTimeout(() => {
      setIsAuthOpen(false);
      setAuthMessage("");
      setRegisterForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    }, 1000);
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const loggedUser = {
      name: loginForm.email.split("@")[0] || "Alex Kumar",
      email: loginForm.email,
    };
    setUser(loggedUser);
    setAuthMessage("✅ Sign in successful!");
    triggerToast(`👤 Signed in as ${loggedUser.name}`);
    setTimeout(() => {
      setIsAuthOpen(false);
      setAuthMessage("");
    }, 1000);
  }

  // Payment Checkout Process
  function startCheckout() {
    if (cartitem.length === 0) return;
    setIsCartOpen(false);
    setCheckoutStep(1);
    setIsCheckoutOpen(true);
  }

  function processPayment(e) {
    e.preventDefault();
    const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
    const orderData = {
      orderId,
      items: [...cartitem],
      totalAmount: cartTotal,
      date: new Date().toISOString().split("T")[0],
      address:
        shippingAddress.address +
        ", " +
        shippingAddress.city +
        " - " +
        shippingAddress.pincode,
      paymentMethod:
        paymentMethod === "card"
          ? "Credit Card (•••• 8910)"
          : paymentMethod === "upi"
            ? `UPI (${upiId || "GPay"})`
            : paymentMethod === "netbanking"
              ? "Net Banking"
              : "Cash on Delivery",
      status: "Order Confirmed 🚚",
      isCancelled: false,
    };
    setLastOrderDetails(orderData);
    setOrdersHistory([orderData, ...ordersHistory]);
    setcartitem([]);
    setCheckoutStep(3);
    triggerToast(`🎉 Order #${orderId} Placed Successfully!`);
  }

  // AI Chatbot Response Generator
  function handleSendChatMessage(textToSend) {
    const query = (textToSend || chatInput).trim();
    if (!query) return;

    const currentTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const newMessages = [
      ...chatMessages,
      { sender: "user", text: query, time: currentTime },
    ];
    setChatMessages(newMessages);
    setChatInput("");

    setTimeout(() => {
      const lowerQuery = query.toLowerCase();
      let botResponse =
        "I'm here to help! Could you please clarify your request? You can search for products, check deals, ask about payments, or cancel orders!";

      if (
        lowerQuery.includes("cancel") ||
        lowerQuery.includes("cancellation")
      ) {
        botResponse =
          "❌ You can easily cancel any placed order! Click on 'My Orders' in the top navigation bar and click the 'Cancel Order' button next to your active order.";
      } else if (
        lowerQuery.includes("laptop") ||
        lowerQuery.includes("macbook") ||
        lowerQuery.includes("computer")
      ) {
        const laptops = productList.filter(
          (p) =>
            p.name.toLowerCase().includes("laptop") ||
            p.name.toLowerCase().includes("macbook") ||
            p.name.toLowerCase().includes("ssd"),
        );
        if (laptops.length > 0) {
          botResponse = `💻 Here are top laptop & storage recommendations: ${laptops
            .slice(0, 3)
            .map((l) => l.name + " (₹" + Number(l.price).toLocaleString() + ")")
            .join(", ")}. Click any product card to see full details!`;
        }
      } else if (
        lowerQuery.includes("deal") ||
        lowerQuery.includes("discount") ||
        lowerQuery.includes("offer")
      ) {
        botResponse =
          "🔥 We have great deals active! Click on the 'Deals' link in the top navbar to view all products with discounts up to 35% OFF!";
      } else if (
        lowerQuery.includes("order") ||
        lowerQuery.includes("track") ||
        lowerQuery.includes("delivery")
      ) {
        botResponse =
          ordersHistory.length > 0
            ? `📦 Your recent Order #${ordersHistory[0].orderId} for ₹${ordersHistory[0].totalAmount.toLocaleString()} is ${ordersHistory[0].status}!`
            : "📦 You can view your order history by clicking 'My Orders' in the navbar!";
      } else if (
        lowerQuery.includes("payment") ||
        lowerQuery.includes("pay") ||
        lowerQuery.includes("upi")
      ) {
        botResponse =
          "💳 We support multiple secure payment options: UPI (GPay, PhonePe, Paytm), Credit/Debit Cards with 256-bit SSL encryption, Net Banking, and Cash on Delivery (COD)!";
      } else if (
        lowerQuery.includes("return") ||
        lowerQuery.includes("refund")
      ) {
        botResponse =
          "🔄 LeelaStore offers a 7-Day Easy Return & Replacement policy on all authentic products!";
      } else if (
        lowerQuery.includes("hi") ||
        lowerQuery.includes("hello") ||
        lowerQuery.includes("hey")
      ) {
        botResponse =
          "Hello there! 👋 How can I assist your shopping experience today?";
      }

      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: botResponse,
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }, 600);
  }

  // Selected Product & Related Products Calculation
  const selectedProduct = productList.find((p) => p.id === selectedProductId);
  const relatedProducts = selectedProduct
    ? productList
        .filter(
          (p) =>
            p.id !== selectedProduct.id &&
            (p.brand === selectedProduct.brand ||
              p.category === selectedProduct.category),
        )
        .slice(0, 4)
    : [];

  // Multi-Filter & Sorting Logic (Brand, Category, Price Range Slider, Search)
  let FilterProducts = productList.filter((p) => {
    const query = Search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      (p.category && p.category.toLowerCase().includes(query));

    const matchesBrand = SelectBrand === "All" ? true : p.brand === SelectBrand;

    const matchesCategory =
      selectCategory === "All Categories"
        ? true
        : p.category === selectCategory;

    const matchesPrice = Number(p.price) <= maxPrice;

    const matchesDeals = showDealsOnly ? Boolean(p.discount) : true;

    return (
      matchesSearch &&
      matchesBrand &&
      matchesCategory &&
      matchesPrice &&
      matchesDeals
    );
  });

  if (sort === "rating") {
    FilterProducts = [...FilterProducts].sort(
      (a, b) => Number(b.rating) - Number(a.rating),
    );
  } else if (sort === "price-high") {
    FilterProducts = [...FilterProducts].sort(
      (a, b) => Number(b.price) - Number(a.price),
    );
  } else if (sort === "price-low") {
    FilterProducts = [...FilterProducts].sort(
      (a, b) => Number(a.price) - Number(b.price),
    );
  }

  return (
    <div className={isDark ? "app-container dark" : "app-container light"}>
      {/* FLOATING TOAST NOTIFICATION */}
      {toast.show && <div className="toast-notification">{toast.message}</div>}

      {/* NAVBAR */}
      <nav className="navbar">
        <div
          className="logo"
          onClick={scrollToProducts}
          style={{ cursor: "pointer" }}
        >
          <h2>⚡ LeelaStore</h2>
        </div>

        <ul className="nav-links">
          <li onClick={scrollToProducts}>Products</li>
          <li
            onClick={handleDealsClick}
            className={showDealsOnly ? "active-link" : ""}
          >
            Deals {showDealsOnly && "🔥"}
          </li>
          <li onClick={() => setIsOrdersOpen(true)}>
            My Orders {ordersHistory.length > 0 && `(${ordersHistory.length})`}
          </li>
          <li onClick={() => setIsSupportOpen(true)}>Support</li>
          <li onClick={() => setIsAboutOpen(true)}>About</li>
        </ul>

        <div className="nav-buttons">
          <div className="Modes">
            <button
              className="mode-toggle-btn"
              onClick={() => setisDark(!isDark)}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? "☀️" : "🌙"}
            </button>
          </div>

          {user ? (
            <div
              className="user-profile-pill"
              onClick={() => setUser(null)}
              title="Click to Sign Out"
            >
              👤 {user.name} (Logout)
            </div>
          ) : (
            <button className="signin" onClick={() => setIsAuthOpen(true)}>
              Sign In / Register
            </button>
          )}

          <button className="shop" onClick={scrollToProducts}>
            Shop Now
          </button>

          {/* Wishlist Button */}
          <button
            className="wishlist-nav-btn"
            onClick={openWishlist}
            title="Wishlist"
          >
            ❤️
            {wishlist.length > 0 && (
              <span className="wishlist-badge">{wishlist.length}</span>
            )}
          </button>

          {/* Cart Button */}
          <button className="cart-btn" onClick={openCart} title="View Cart">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </nav>

      {/* CART SIDEBAR */}
      <div className={`cart-sidebar ${isCartOpen ? "open" : ""}`}>
        <div className="cart-sidebar-header">
          <h3>🛒 Your Shopping Cart</h3>
          <button
            className="cart-close-btn"
            onClick={() => setIsCartOpen(false)}
          >
            ✕
          </button>
        </div>

        {cartitem.length === 0 ? (
          <div className="cart-empty">
            <p>🛍️ Your cart is empty</p>
            <span>Add products to get started!</span>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {cartitem.map((item) => (
                <div key={item.id} className="cart-item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">
                      ₹{Number(item.price).toLocaleString()}
                    </p>
                    <div className="quantity-controls">
                      <button
                        className="qty-btn"
                        onClick={() => removeFromCart(item.id)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => addToCart(item)}
                      >
                        +
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => deleteFromCart(item.id)}
                        title="Remove item"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Subtotal</span>
                <span className="total-price">
                  ₹{cartTotal.toLocaleString()}
                </span>
              </div>
              <button className="checkout-btn" onClick={startCheckout}>
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </div>

      {/* WISHLIST SIDEBAR */}
      <div className={`wishlist-sidebar ${isWishlistOpen ? "open" : ""}`}>
        <div className="wishlist-sidebar-header">
          <h3>❤️ Your Saved Wishlist</h3>
          <button
            className="cart-close-btn"
            onClick={() => setIsWishlistOpen(false)}
          >
            ✕
          </button>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="cart-empty">
            <p>💝 Your wishlist is empty</p>
            <span>Save products you love for later!</span>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {wishlistProducts.map((item) => (
                <div key={item.id} className="wishlist-item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">
                      ₹{Number(item.price).toLocaleString()}
                    </p>
                    {item.originalPrice && (
                      <p className="wishlist-original-price">
                        ₹{Number(item.originalPrice).toLocaleString()}
                      </p>
                    )}
                    <div className="wishlist-item-actions">
                      <button
                        className="wishlist-add-cart-btn"
                        onClick={() => addToCart(item)}
                      >
                        🛒 Add to Cart
                      </button>
                      <button
                        className="wishlist-remove-btn"
                        onClick={() => tooglewishlist(item.id)}
                        title="Remove from Wishlist"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>{wishlistProducts.length} items saved</span>
              </div>
              <button
                className="checkout-btn wishlist-all-btn"
                onClick={addAllWishlistToCart}
              >
                🛒 Move All to Cart
              </button>
            </div>
          </>
        )}
      </div>

      {/* OVERLAY */}
      {(isCartOpen || isWishlistOpen) && (
        <div className="cart-overlay" onClick={closeAllSidebars}></div>
      )}

      {/* HERO SECTION */}
      <section className="hero">
        <div className="badge">🚀 Premium Electronics & Store 2026</div>

        <h1>
          Smart World Of Products
          <br />
          <span>Is Here.</span>
        </h1>

        <p>
          Discover cutting-edge smartphones, laptops, audio gear, accessories,
          and plain background cutout product images loaded live.
        </p>

        <div className="hero-buttons">
          <button className="primary-btn" onClick={scrollToProducts}>
            Shop Collection
          </button>
          <button className="secondary-btn" onClick={handleDealsClick}>
            Explore Special Deals 🔥
          </button>
        </div>
      </section>

      {/* STATS SECTION */}
      <div className="card-body">
        <div className="row g-0 text-center">
          <div className="col-sm-8 col-md-5">
            <h1>500k+</h1>
            <span>Happy Customers</span>
          </div>
          <div className="col-4 col-md-3">
            <h1>{productList.length}+</h1>
            <span>Plain Background Products</span>
          </div>
          <div className="col-4 col-md-3">
            <h1>24/7</h1>
            <span>Express Delivery & Support</span>
          </div>
        </div>
      </div>

      {/* PRODUCTS & FILTERS SECTION */}
      <section id="products-section">
        <div className="selling-product">
          <h1>
            {showDealsOnly ? "🔥 Special Discount Deals" : "Explore Products"}
          </h1>
          <span>
            {showDealsOnly
              ? "Handpicked products with exclusive discounts"
              : "Click on any product card to view detailed specifications & related items"}
          </span>
        </div>

        {/* CATEGORY FILTER PILLS */}
        <div className="category-filters-container">
          <div className="category-pills">
            {allCategories.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${selectCategory === cat ? "active" : ""}`}
                onClick={() => setSelectCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* UNIQUE BRAND FILTERS */}
        <div className="brand-filters-container">
          <span className="brand-filter-title">Filter by Brand:</span>
          <div className="brand-pills">
            {allBrands.map((b) => (
              <button
                key={b}
                className={`brand-pill ${SelectBrand === b ? "active" : ""}`}
                onClick={() => setselectBrand(b)}
              >
                {b === "All" ? "🌐 All Brands" : b}
              </button>
            ))}
          </div>
        </div>

        {/* PRICE RANGE SLIDER & SEARCH BAR */}
        <div className="search-sort-bar flex-column flex-md-row">
          <div className="search-wrapper w-100">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search products by name, brand, category..."
              value={Search}
              onChange={(e) => setsearch(e.target.value)}
            />
            {Search && (
              <button
                className="search-clear-btn"
                onClick={() => setsearch("")}
              >
                ✕
              </button>
            )}
          </div>

          {/* Price Range Slider */}
          <div className="price-slider-wrapper">
            <label>
              Max Price: <strong>₹{maxPrice.toLocaleString()}</strong>
            </label>
            <input
              type="range"
              min="1000"
              max="400000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </div>

          <div className="sort-wrapper">
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setsort(e.target.value)}
            >
              <option value="">Sort By Default</option>
              <option value="rating">⭐ Highest Rated</option>
              <option value="price-high">💰 Price (High to Low)</option>
              <option value="price-low">💸 Price (Low to High)</option>
            </select>
          </div>
        </div>

        {/* RESULTS INFO */}
        <div className="results-info">
          <span>
            Showing <strong>{FilterProducts.length}</strong> of{" "}
            {productList.length} products
            {SelectBrand !== "All" && (
              <>
                {" "}
                | Brand: <strong>{SelectBrand}</strong>
              </>
            )}
            {selectCategory !== "All Categories" && (
              <>
                {" "}
                | Category: <strong>{selectCategory}</strong>
              </>
            )}
            {maxPrice < 400000 && (
              <>
                {" "}
                | Max Price: <strong>₹{maxPrice.toLocaleString()}</strong>
              </>
            )}
            {Search && (
              <>
                {" "}
                | Search: "<strong>{Search}</strong>"
              </>
            )}
            {showDealsOnly && <> (Deals Only)</>}
          </span>
        </div>

        {/* PRODUCT GRID */}
        <div className="product-container">
          {FilterProducts.length === 0 ? (
            <div className="no-results">
              <p>😕 No matching products found</p>
              <span>
                Try adjusting your filters, price range, or search criteria
              </span>
              <button
                className="primary-btn"
                onClick={() => {
                  setsearch("");
                  setselectBrand("All");
                  setSelectCategory("All Categories");
                  setMaxPrice(400000);
                  setsort("");
                  setShowDealsOnly(false);
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            FilterProducts.map((data) => (
              <ProductCard
                key={data.id}
                id={data.id}
                image={data.image}
                name={data.name}
                price={data.price}
                originalPrice={data.originalPrice}
                discount={data.discount}
                rating={data.rating}
                isBestSeller={data.isBestSeller}
                isWishlisted={wishlist.includes(data.id)}
                isTogglelsit={() => tooglewishlist(data.id)}
                AddToCart={() => addToCart(data)}
                cartQuantity={
                  cartitem.find((item) => item.id === data.id)?.quantity || 0
                }
                onIncrease={() => addToCart(data)}
                onDecrease={() => removeFromCart(data.id)}
                onCardClick={(id) => setSelectedProductId(id)}
              />
            ))
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <p>LeelaStore Electronics & Products © 2026 | All Rights Reserved</p>
      </footer>

      {/* SELECTED UNIQUE PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedProductId(null)}
        >
          <div
            className="modal-card product-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => setSelectedProductId(null)}
            >
              ✕
            </button>

            <div className="product-detail-layout">
              <div className="detail-img-box">
                {selectedProduct.discount && (
                  <span className="discount-badge">
                    {selectedProduct.discount}
                  </span>
                )}
                <img src={selectedProduct.image} alt={selectedProduct.name} />
              </div>

              <div className="detail-info-box">
                <span className="detail-brand-badge">
                  {selectedProduct.brand}
                </span>
                <h2>{selectedProduct.name}</h2>

                <div className="rating-row my-2">
                  <span className="stars">
                    {"★".repeat(Math.floor(selectedProduct.rating || 5))}
                  </span>
                  <span className="rating font-weight-bold">
                    {selectedProduct.rating} Rating
                  </span>
                  {selectedProduct.isBestSeller && (
                    <span className="bestseller ms-2">BESTSELLER</span>
                  )}
                </div>

                <div className="detail-price-box">
                  <span className="detail-price">
                    ₹{Number(selectedProduct.price).toLocaleString()}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="detail-orig-price">
                      ₹{Number(selectedProduct.originalPrice).toLocaleString()}
                    </span>
                  )}
                </div>

                <p className="detail-desc">{selectedProduct.description}</p>

                <div className="detail-actions">
                  <button
                    className="primary-btn flex-grow-1"
                    onClick={() => {
                      addToCart(selectedProduct);
                      openCart();
                    }}
                  >
                    🛒 Add to Cart & View
                  </button>
                  <button
                    className={`wishlist-nav-btn ${wishlist.includes(selectedProduct.id) ? "active" : ""}`}
                    onClick={() => tooglewishlist(selectedProduct.id)}
                  >
                    {wishlist.includes(selectedProduct.id) ? "❤️" : "♡"}
                  </button>
                </div>
              </div>
            </div>

            {/* RELATED PRODUCTS SECTION */}
            {relatedProducts.length > 0 && (
              <div className="related-products-section">
                <h3>🔗 Related Products from {selectedProduct.brand}</h3>
                <div className="related-products-grid">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      className="related-item-card"
                      onClick={() => setSelectedProductId(rel.id)}
                    >
                      <img src={rel.image} alt={rel.name} />
                      <div className="related-item-info">
                        <h5>{rel.name}</h5>
                        <strong>₹{Number(rel.price).toLocaleString()}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MY ORDERS HISTORY MODAL (WITH ORDER CANCELLATION) */}
      {isOrdersOpen && (
        <div className="modal-backdrop" onClick={() => setIsOrdersOpen(false)}>
          <div
            className="modal-card checkout-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => setIsOrdersOpen(false)}
            >
              ✕
            </button>
            <h3>📦 Your Placed Orders</h3>
            <p className="modal-subtitle">
              Track status, manage orders & cancel if needed
            </p>

            {ordersHistory.length === 0 ? (
              <div className="text-center py-4">
                <p>🛍️ You haven't placed any orders yet.</p>
              </div>
            ) : (
              <div className="orders-history-list">
                {ordersHistory.map((ord) => (
                  <div
                    key={ord.orderId}
                    className={`order-history-card ${ord.isCancelled ? "cancelled" : ""}`}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <strong>{ord.orderId}</strong>
                        <span className="text-muted ms-2">({ord.date})</span>
                      </div>
                      <span
                        className={`order-status-badge ${ord.isCancelled ? "cancelled-badge" : ""}`}
                      >
                        {ord.status}
                      </span>
                    </div>
                    <div className="order-history-items">
                      {ord.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="d-flex justify-content-between text-muted text-sm my-1"
                        >
                          <span>
                            • {it.name} (x{it.quantity})
                          </span>
                          <span>
                            ₹{(Number(it.price) * it.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                      <div>
                        <span className="text-muted text-xs d-block">
                          Payment: {ord.paymentMethod}
                        </span>
                        <strong className="text-primary fs-5">
                          ₹{ord.totalAmount.toLocaleString()}
                        </strong>
                      </div>

                      {/* ORDER CANCELLATION BUTTON */}
                      {!ord.isCancelled ? (
                        <button
                          className="cancel-order-btn"
                          onClick={() => handleCancelOrder(ord.orderId)}
                          title="Cancel Order and Initiate Refund"
                        >
                          ❌ Cancel Order
                        </button>
                      ) : (
                        <span className="text-xs text-danger font-weight-bold">
                          Refund Processed to Source
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI CHATBOT ASSISTANT WIDGET */}
      <div className="chatbot-wrapper">
        {!isChatOpen && (
          <button
            className="chatbot-launcher-btn"
            onClick={() => setIsChatOpen(true)}
          >
            🤖 <span className="chat-badge-dot"></span>
          </button>
        )}

        {isChatOpen && (
          <div className="chatbot-window">
            <div className="chatbot-header">
              <div className="d-flex align-items-center gap-2">
                <button
                  className="chat-back-btn"
                  onClick={() => setIsChatOpen(false)}
                  title="Minimize Chat"
                >
                  ←
                </button>
                <span className="bot-avatar">🤖</span>
                <div>
                  <strong>LeelaAI Assistant</strong>
                  <span className="bot-status-text">● Online</span>
                </div>
              </div>
              <button
                className="chat-close-icon"
                onClick={() => setIsChatOpen(false)}
                title="Close Assistant"
              >
                ✕
              </button>
            </div>

            <div className="chatbot-body">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`chat-message ${msg.sender}`}>
                  <div className="message-bubble">{msg.text}</div>
                  <span className="message-time">{msg.time}</span>
                </div>
              ))}
            </div>

            <div className="chat-quick-prompts">
              <button
                onClick={() => handleSendChatMessage("Recommend a Laptop")}
              >
                💻 Laptops
              </button>
              <button onClick={() => handleSendChatMessage("Show Best Deals")}>
                🔥 Top Deals
              </button>
              <button onClick={() => handleSendChatMessage("Cancel my order")}>
                ❌ Cancel Order
              </button>
              <button onClick={() => handleSendChatMessage("Track my order")}>
                📦 Track Order
              </button>
              <button
                onClick={() => handleSendChatMessage("What payment options?")}
              >
                💳 Payments
              </button>
            </div>

            <form
              className="chatbot-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChatMessage();
              }}
            >
              <input
                type="text"
                placeholder="Ask LeelaAI anything..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" title="Send Message">
                ✈️
              </button>
            </form>
          </div>
        )}
      </div>

      {/* SLEEK AUTHENTICATION & REGISTRATION MODAL */}
      {isAuthOpen && (
        <div className="modal-backdrop" onClick={() => setIsAuthOpen(false)}>
          <div
            className="modal-card auth-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => setIsAuthOpen(false)}
            >
              ✕
            </button>

            <div className="auth-header-box text-center mb-3">
              <span className="auth-brand-icon">⚡</span>
              <h3>Welcome to LeelaStore</h3>
              <p className="modal-subtitle">
                Sign in or create an account to get started
              </p>
            </div>

            {/* TAB SELECTOR */}
            <div className="auth-tabs">
              <button
                className={`auth-tab ${authTab === "signin" ? "active" : ""}`}
                onClick={() => {
                  setAuthTab("signin");
                  setAuthMessage("");
                }}
              >
                Sign In
              </button>
              <button
                className={`auth-tab ${authTab === "register" ? "active" : ""}`}
                onClick={() => {
                  setAuthTab("register");
                  setAuthMessage("");
                }}
              >
                Register / Sign Up
              </button>
            </div>

            {authMessage && (
              <div className="auth-alert-message">{authMessage}</div>
            )}

            {/* QUICK SOCIAL SIGN IN */}
            <div className="social-auth-buttons mb-3">
              <button
                type="button"
                className="social-btn google-btn"
                onClick={() => {
                  setUser({ name: "Google User", email: "user@gmail.com" });
                  setIsAuthOpen(false);
                  triggerToast("🌐 Signed in via Google Account");
                }}
              >
                🌐 Continue with Google
              </button>
              <button
                type="button"
                className="social-btn apple-btn"
                onClick={() => {
                  setUser({ name: "Apple User", email: "user@icloud.com" });
                  setIsAuthOpen(false);
                  triggerToast(" Signed in via Apple ID");
                }}
              >
                 Continue with Apple
              </button>
            </div>

            <div className="auth-divider">
              <span>or continue with email</span>
            </div>

            {authTab === "signin" ? (
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label>📧 Email Address</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>🔑 Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, password: e.target.value })
                    }
                    required
                  />
                </div>
                <button type="submit" className="checkout-btn mt-3">
                  Sign In to Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit}>
                <div className="form-group">
                  <label>👤 Full Name</label>
                  <input
                    type="text"
                    placeholder="Alex Kumar"
                    value={registerForm.fullName}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        fullName: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>📧 Email Address</label>
                  <input
                    type="email"
                    placeholder="alex@example.com"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>📞 Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={registerForm.phone}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        phone: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-6 form-group">
                    <label>🔑 Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          password: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="col-6 form-group">
                    <label>🔑 Confirm Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={registerForm.confirmPassword}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="checkout-btn mt-3">
                  Create Account & Register
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SUPPORT MODAL */}
      {isSupportOpen && (
        <div className="modal-backdrop" onClick={() => setIsSupportOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setIsSupportOpen(false)}
            >
              ✕
            </button>
            <h3>🎧 Customer Support</h3>
            <p className="modal-subtitle">
              We are here to help you 24/7 with your orders
            </p>
            <div className="support-options">
              <div className="support-item">
                <span className="support-icon">📞</span>
                <div>
                  <strong>Phone Support</strong>
                  <p>1800-425-LEELA (Toll Free)</p>
                </div>
              </div>
              <div className="support-item">
                <span className="support-icon">✉️</span>
                <div>
                  <strong>Email Us</strong>
                  <p>support@leelastore.com</p>
                </div>
              </div>
              <div className="support-item">
                <span className="support-icon">💬</span>
                <div>
                  <strong>Live Chat Assistant</strong>
                  <p>Click the 🤖 icon at bottom-right</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABOUT MODAL */}
      {isAboutOpen && (
        <div className="modal-backdrop" onClick={() => setIsAboutOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setIsAboutOpen(false)}
            >
              ✕
            </button>
            <h3>ℹ️ About LeelaStore</h3>
            <p className="modal-subtitle">
              Your Premier Destination for Electronics & Products
            </p>
            <p style={{ lineHeight: "1.6", color: "var(--text-secondary)" }}>
              LeelaStore features clean, plain background product cutouts loaded
              dynamically from FakeStore API alongside authentic electronics.
            </p>
          </div>
        </div>
      )}

      {/* ENHANCED PAYMENT CHECKOUT GATEWAY MODAL */}
      {isCheckoutOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setIsCheckoutOpen(false)}
        >
          <div
            className="modal-card checkout-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => setIsCheckoutOpen(false)}
            >
              ✕
            </button>

            {checkoutStep === 1 && (
              <>
                <h3>📦 Shipping & Order Details</h3>
                <p className="modal-subtitle">
                  Step 1 of 2: Confirm delivery location
                </p>

                <div className="checkout-summary-box">
                  <h4>Order Items ({cartCount})</h4>
                  <div className="checkout-items-mini">
                    {cartitem.map((item) => (
                      <div key={item.id} className="checkout-mini-item">
                        <span>
                          {item.name} (x{item.quantity})
                        </span>
                        <strong>
                          ₹
                          {(
                            Number(item.price) * item.quantity
                          ).toLocaleString()}
                        </strong>
                      </div>
                    ))}
                  </div>
                  <div className="checkout-row grand-total">
                    <span>Total Amount Payable:</span>
                    <strong>₹{cartTotal.toLocaleString()}</strong>
                  </div>
                </div>

                <div className="form-group">
                  <label>👤 Full Name</label>
                  <input
                    type="text"
                    value={shippingAddress.fullName}
                    onChange={(e) =>
                      setShippingAddress({
                        ...shippingAddress,
                        fullName: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>📍 Delivery Address</label>
                  <input
                    type="text"
                    value={shippingAddress.address}
                    onChange={(e) =>
                      setShippingAddress({
                        ...shippingAddress,
                        address: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="row">
                  <div className="col-6 form-group">
                    <label>🌆 City</label>
                    <input
                      type="text"
                      value={shippingAddress.city}
                      onChange={(e) =>
                        setShippingAddress({
                          ...shippingAddress,
                          city: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="col-6 form-group">
                    <label>📮 Pincode</label>
                    <input
                      type="text"
                      value={shippingAddress.pincode}
                      onChange={(e) =>
                        setShippingAddress({
                          ...shippingAddress,
                          pincode: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <button
                  className="checkout-btn mt-3"
                  onClick={() => setCheckoutStep(2)}
                >
                  Proceed to Select Payment Method →
                </button>
              </>
            )}

            {checkoutStep === 2 && (
              <>
                <h3>💳 Secure Payment Gateway</h3>
                <p className="modal-subtitle">
                  Step 2 of 2: Choose how you want to pay
                </p>

                {/* PAYMENT METHOD TABS */}
                <div className="payment-methods-grid">
                  <button
                    className={`payment-tab ${paymentMethod === "card" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    💳 Credit / Debit Card
                  </button>
                  <button
                    className={`payment-tab ${paymentMethod === "upi" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("upi")}
                  >
                    📱 UPI / Instant Transfer
                  </button>
                  <button
                    className={`payment-tab ${paymentMethod === "netbanking" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("netbanking")}
                  >
                    🏦 Net Banking
                  </button>
                  <button
                    className={`payment-tab ${paymentMethod === "cod" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("cod")}
                  >
                    💵 Cash on Delivery
                  </button>
                </div>

                <form onSubmit={processPayment} className="mt-2">
                  {/* CREDIT / DEBIT CARD INPUT FIELDS */}
                  {paymentMethod === "card" && (
                    <div className="payment-details-box">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="text-sm text-muted">
                          Accepts Visa, Mastercard, RuPay & Amex
                        </span>
                        <span className="card-brand-badges">💳 💳 💳</span>
                      </div>

                      <div className="form-group">
                        <label>Cardholder Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Alex Kumar"
                          value={cardDetails.name}
                          onChange={(e) =>
                            setCardDetails({
                              ...cardDetails,
                              name: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Card Number</label>
                        <input
                          type="text"
                          placeholder="4532 •••• •••• 8910"
                          maxLength="19"
                          value={cardDetails.number}
                          onChange={(e) =>
                            setCardDetails({
                              ...cardDetails,
                              number: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="row">
                        <div className="col-6 form-group">
                          <label>Expiry Date</label>
                          <input
                            type="text"
                            placeholder="MM / YY"
                            maxLength="5"
                            value={cardDetails.expiry}
                            onChange={(e) =>
                              setCardDetails({
                                ...cardDetails,
                                expiry: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                        <div className="col-6 form-group">
                          <label>CVV / CVC</label>
                          <input
                            type="password"
                            placeholder="•••"
                            maxLength="4"
                            value={cardDetails.cvv}
                            onChange={(e) =>
                              setCardDetails({
                                ...cardDetails,
                                cvv: e.target.value,
                              })
                            }
                            required
                          />
                        </div>
                      </div>
                      <span className="ssl-security-tag">
                        🔒 256-Bit SSL Encrypted & PCI-DSS Compliant
                      </span>
                    </div>
                  )}

                  {/* UPI INPUT FIELDS */}
                  {paymentMethod === "upi" && (
                    <div className="payment-details-box">
                      <div className="upi-app-buttons">
                        <button
                          type="button"
                          onClick={() => setUpiId("alex@okgpay")}
                        >
                          Google Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpiId("alex@ybl")}
                        >
                          PhonePe
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpiId("alex@paytm")}
                        >
                          Paytm
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpiId("alex@bhim")}
                        >
                          BHIM
                        </button>
                      </div>

                      <div className="form-group mt-3">
                        <label>Virtual Payment Address (VPA / UPI ID)</label>
                        <input
                          type="text"
                          placeholder="username@upi"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          required
                        />
                      </div>
                      <p className="text-xs text-muted mt-2">
                        A payment request link will be sent to your UPI app
                        instantly.
                      </p>
                    </div>
                  )}

                  {/* NET BANKING INPUT FIELDS */}
                  {paymentMethod === "netbanking" && (
                    <div className="payment-details-box">
                      <div className="form-group">
                        <label>Select Your Bank</label>
                        <select className="form-select">
                          <option>HDFC Bank - NetBanking</option>
                          <option>State Bank of India (SBI)</option>
                          <option>ICICI Bank - iMobile</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                          <option>Punjab National Bank</option>
                        </select>
                      </div>
                      <p className="text-xs text-muted mt-2">
                        You will be redirected to your bank's secure login
                        portal.
                      </p>
                    </div>
                  )}

                  {/* CASH ON DELIVERY */}
                  {paymentMethod === "cod" && (
                    <div className="payment-details-box text-center py-4">
                      <span className="fs-1">💵</span>
                      <h5 className="mt-2">Pay Cash on Delivery</h5>
                      <p className="text-muted text-sm">
                        Pay ₹{cartTotal.toLocaleString()} in cash or via QR code
                        to the delivery executive when your package arrives.
                      </p>
                    </div>
                  )}

                  <div className="d-flex gap-2 mt-3">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => setCheckoutStep(1)}
                    >
                      ← Back
                    </button>
                    <button type="submit" className="checkout-btn flex-grow-1">
                      Pay ₹{cartTotal.toLocaleString()} Now 🎉
                    </button>
                  </div>
                </form>
              </>
            )}

            {checkoutStep === 3 && lastOrderDetails && (
              <div className="order-success-box text-center">
                <div className="success-icon">
                  {lastOrderDetails.isCancelled ? "🚫" : "🎉"}
                </div>
                <h3>
                  {lastOrderDetails.isCancelled
                    ? "Order Cancelled"
                    : "Payment Successful!"}
                </h3>
                <p className="text-muted">
                  {lastOrderDetails.isCancelled
                    ? "Your order has been cancelled and refund is initiated."
                    : "Thank you for shopping at LeelaStore"}
                </p>
                <div className="order-details-card text-start">
                  <p>
                    <strong>Order ID:</strong> {lastOrderDetails.orderId}
                  </p>
                  <p>
                    <strong>Amount:</strong> ₹
                    {lastOrderDetails.totalAmount.toLocaleString()}
                  </p>
                  <p>
                    <strong>Status:</strong> {lastOrderDetails.status}
                  </p>
                  <p>
                    <strong>Payment Mode:</strong>{" "}
                    {lastOrderDetails.paymentMethod}
                  </p>
                  <p>
                    <strong>Delivering to:</strong> {lastOrderDetails.address}
                  </p>
                </div>

                {!lastOrderDetails.isCancelled ? (
                  <div className="d-flex gap-2 mt-3">
                    <button
                      className="cancel-order-btn py-2 px-3 flex-grow-1"
                      onClick={() =>
                        handleCancelOrder(lastOrderDetails.orderId)
                      }
                    >
                      ❌ Cancel Order
                    </button>
                    <button
                      className="checkout-btn py-2 px-3 flex-grow-1"
                      onClick={() => {
                        setIsCheckoutOpen(false);
                        setCheckoutStep(1);
                      }}
                    >
                      Continue Shopping 🛒
                    </button>
                  </div>
                ) : (
                  <button
                    className="checkout-btn mt-3"
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setCheckoutStep(1);
                    }}
                  >
                    Continue Shopping 🛒
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
