
const API = "/api";
let token = localStorage.getItem("shopeasy_token");
let currentUser = JSON.parse(localStorage.getItem("shopeasy_user") || "null");

async function request(url, options = {}) {
    const response = await fetch(API + url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }
    return data;
}

function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[char]);
}

function updateNavigation() {
    document.getElementById("authNav").classList.toggle("hidden", !!token);
    document.getElementById("logoutNav").classList.toggle("hidden", !token);
    document.getElementById("adminNav").classList.toggle(
        "hidden", !currentUser || currentUser.role !== "admin"
    );
}

async function loadCategories() {
    try {
        const categories = await request("/categories");
        const select = document.getElementById("categoryFilter");
        select.innerHTML = '<option value="">All Categories</option>' +
            categories.map(c =>
                `<option value="${c.id}">${escapeHTML(c.name)}</option>`
            ).join("");
    } catch (error) {
        toast(error.message);
    }
}

async function loadProducts() {
    const search = document.getElementById("searchInput").value.trim();
    const category = document.getElementById("categoryFilter").value;
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (category) params.set("category", category);

    try {
        const products = await request("/products?" + params.toString());
        const grid = document.getElementById("productGrid");

        if (!products.length) {
            grid.innerHTML = '<p class="empty">No products found.</p>';
            return;
        }

        grid.innerHTML = products.map(p => `
            <article class="product-card">
                <div class="product-image">
                    <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"
                         onerror="this.src='https://placehold.co/600x400?text=ShopEasy'">
                    ${p.stock < 1 ? '<span class="stock-label">Out of stock</span>' : ""}
                </div>
                <div class="product-info">
                    <p class="category">${escapeHTML(p.category)}</p>
                    <h3>${escapeHTML(p.name)}</h3>
                    <p class="description">${escapeHTML(p.description)}</p>
                    <div class="product-bottom">
                        <strong>₹${Number(p.price).toLocaleString("en-IN")}</strong>
                        <button ${p.stock < 1 ? "disabled" : ""}
                            onclick="addToCart(${p.id})">Add to Cart</button>
                    </div>
                    <small>${p.stock} available</small>
                </div>
            </article>
        `).join("");
    } catch (error) {
        toast(error.message);
    }
}

async function addToCart(id) {
    if (!token) return showAuth();

    try {
        await request("/cart", {
            method: "POST",
            body: JSON.stringify({ product_id: id, quantity: 1 })
        });
        toast("Product added to cart.");
        updateCartCount();
    } catch (error) {
        toast(error.message);
    }
}

async function updateCartCount() {
    if (!token) {
        document.getElementById("cartCount").textContent = "0";
        return;
    }

    try {
        const cart = await request("/cart");
        const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById("cartCount").textContent = count;
    } catch {
        document.getElementById("cartCount").textContent = "0";
    }
}

function showHome() {
    document.getElementById("hero").classList.remove("hidden");
    document.getElementById("products").classList.remove("hidden");
    document.getElementById("content").innerHTML = "";
    loadProducts();
}

function showAuth() {
    document.getElementById("hero").classList.add("hidden");
    document.getElementById("products").classList.add("hidden");

    document.getElementById("content").innerHTML = `
        <div class="auth-card">
            <p class="eyebrow">WELCOME TO SHOPEASY</p>
            <h2>Login to your account</h2>
            <form onsubmit="login(event)">
                <input id="loginEmail" type="email" placeholder="Email address" required>
                <input id="loginPassword" type="password" placeholder="Password" required>
                <button class="primary-btn">Login</button>
            </form>
            <div class="or">New to ShopEasy?</div>
            <h3>Create an account</h3>
            <form onsubmit="register(event)">
                <input id="registerName" placeholder="Full name" required>
                <input id="registerEmail" type="email" placeholder="Email address" required>
                <input id="registerPassword" type="password" minlength="6" placeholder="Password (minimum 6 characters)" required>
                <button class="secondary-btn">Register</button>
            </form>
        </div>`;
}

async function login(event) {
    event.preventDefault();

    try {
        const data = await request("/auth/login", {
            method: "POST",
            body: JSON.stringify({
                email: document.getElementById("loginEmail").value,
                password: document.getElementById("loginPassword").value
            })
        });

        saveSession(data);
        toast("Login successful.");
        showHome();
    } catch (error) {
        toast(error.message);
    }
}

async function register(event) {
    event.preventDefault();

    try {
        const data = await request("/auth/register", {
            method: "POST",
            body: JSON.stringify({
                name: document.getElementById("registerName").value,
                email: document.getElementById("registerEmail").value,
                password: document.getElementById("registerPassword").value
            })
        });

        saveSession(data);
        toast("Account created successfully.");
        showHome();
    } catch (error) {
        toast(error.message);
    }
}

function saveSession(data) {
    token = data.token;
    currentUser = data.user;
    localStorage.setItem("shopeasy_token", token);
    localStorage.setItem("shopeasy_user", JSON.stringify(currentUser));
    updateNavigation();
    updateCartCount();
}

function logout() {
    token = null;
    currentUser = null;
    localStorage.removeItem("shopeasy_token");
    localStorage.removeItem("shopeasy_user");
    updateNavigation();
    updateCartCount();
    toast("You have logged out.");
    showHome();
}

async function showCart() {
    if (!token) return showAuth();

    document.getElementById("hero").classList.add("hidden");
    document.getElementById("products").classList.add("hidden");

    try {
        const cart = await request("/cart");
        const content = document.getElementById("content");

        if (!cart.items.length) {
            content.innerHTML = '<div class="empty"><h2>Your cart is empty</h2><button onclick="showHome()">Continue Shopping</button></div>';
            return;
        }

        content.innerHTML = `
            <div class="section-heading"><h2>Your Shopping Cart</h2></div>
            <div class="cart-list">
                ${cart.items.map(item => `
                    <div class="cart-item">
                        <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
                        <div class="cart-details">
                            <h3>${escapeHTML(item.name)}</h3>
                            <p>₹${item.price} each</p>
                            <input type="number" min="1" max="${item.stock}"
                                value="${item.quantity}"
                                onchange="changeQuantity(${item.product_id}, this.value)">
                        </div>
                        <strong>₹${item.subtotal.toLocaleString("en-IN")}</strong>
                        <button class="danger-btn" onclick="removeCartItem(${item.product_id})">Remove</button>
                    </div>
                `).join("")}
            </div>
            <div class="cart-total">
                <h3>Total: ₹${cart.total.toLocaleString("en-IN")}</h3>
                <button class="primary-btn" onclick="showCheckout()">Proceed to Checkout</button>
            </div>`;
    } catch (error) {
        toast(error.message);
    }
}

async function changeQuantity(id, value) {
    try {
        await request("/cart/" + id, {
            method: "PUT",
            body: JSON.stringify({ quantity: Number(value) })
        });
        showCart();
        updateCartCount();
    } catch (error) {
        toast(error.message);
        showCart();
    }
}

async function removeCartItem(id) {
    try {
        await request("/cart/" + id, { method: "DELETE" });
        toast("Item removed.");
        showCart();
        updateCartCount();
    } catch (error) {
        toast(error.message);
    }
}

function showCheckout() {
    document.getElementById("content").innerHTML = `
        <div class="auth-card checkout-card">
            <p class="eyebrow">ALMOST THERE</p>
            <h2>Shipping Details</h2>
            <form onsubmit="placeOrder(event)">
                <input id="fullName" placeholder="Full name" value="${escapeHTML(currentUser?.name || "")}" required>
                <input id="phone" placeholder="10-digit phone number" maxlength="10" required>
                <textarea id="address" placeholder="Full shipping address" required></textarea>
                <input id="city" placeholder="City" required>
                <input id="pincode" placeholder="6-digit PIN code" maxlength="6" required>
                <label class="payment-label">Payment Method</label>
                <div class="cod">Cash on Delivery (COD)</div>
                <button class="primary-btn">Place Order</button>
            </form>
        </div>`;
}

async function placeOrder(event) {
    event.preventDefault();

    try {
        const data = await request("/orders", {
            method: "POST",
            body: JSON.stringify({
                full_name: document.getElementById("fullName").value,
                phone: document.getElementById("phone").value,
                address: document.getElementById("address").value,
                city: document.getElementById("city").value,
                pincode: document.getElementById("pincode").value
            })
        });

        document.getElementById("content").innerHTML = `
            <div class="success-card">
                <div class="success-mark">✓</div>
                <h2>Order placed successfully!</h2>
                <p>Your order number is <strong>#${data.orderId}</strong>.</p>
                <p>Total amount: <strong>₹${data.total.toLocaleString("en-IN")}</strong></p>
                <p>Payment: Cash on Delivery</p>
                <button class="primary-btn" onclick="showOrders()">View My Orders</button>
            </div>`;
        updateCartCount();
    } catch (error) {
        toast(error.message);
    }
}

async function showOrders() {
    if (!token) return showAuth();

    document.getElementById("hero").classList.add("hidden");
    document.getElementById("products").classList.add("hidden");

    try {
        const orders = await request("/orders");
        document.getElementById("content").innerHTML = `
            <h2>My Orders</h2>
            ${orders.length ? orders.map(o => `
                <div class="order-card">
                    <div>
                        <strong>Order #${o.id}</strong>
                        <p>${new Date(o.created_at + " UTC").toLocaleString()}</p>
                        <p>₹${o.total.toLocaleString("en-IN")}</p>
                    </div>
                    <span class="status">${escapeHTML(o.status)}</span>
                    <button onclick="showOrderDetail(${o.id})">View Details</button>
                </div>
            `).join("") : '<p class="empty">You have not placed any orders yet.</p>'}`;
    } catch (error) {
        toast(error.message);
    }
}

async function showOrderDetail(id) {
    try {
        const order = await request("/orders/" + id);
        document.getElementById("content").innerHTML = `
            <div class="auth-card">
                <h2>Order #${order.id}</h2>
                <p>Status: <strong>${escapeHTML(order.status)}</strong></p>
                <p>Shipping to: ${escapeHTML(order.full_name)}, ${escapeHTML(order.address)}, ${escapeHTML(order.city)} - ${escapeHTML(order.pincode)}</p>
                <h3>Items</h3>
                ${order.items.map(item => `
                    <p>${escapeHTML(item.product_name)} × ${item.quantity} — ₹${item.price * item.quantity}</p>
                `).join("")}
                <h3>Total: ₹${order.total}</h3>
                <button onclick="showOrders()">Back to Orders</button>
            </div>`;
    } catch (error) {
        toast(error.message);
    }
}

async function showAdmin() {
    if (!currentUser || currentUser.role !== "admin") return toast("Admin access required.");

    document.getElementById("hero").classList.add("hidden");
    document.getElementById("products").classList.add("hidden");

    try {
        const [stats, products, orders, categories] = await Promise.all([
            request("/admin/stats"),
            request("/products"),
            request("/admin/orders"),
            request("/categories")
        ]);

        document.getElementById("content").innerHTML = `
            <h2>Admin Dashboard</h2>
            <div class="stats-grid">
                <div class="stat-card"><span>Customers</span><strong>${stats.users}</strong></div>
                <div class="stat-card"><span>Products</span><strong>${stats.products}</strong></div>
                <div class="stat-card"><span>Orders</span><strong>${stats.orders}</strong></div>
                <div class="stat-card"><span>Revenue</span><strong>₹${stats.revenue}</strong></div>
            </div>

            <div class="admin-panel">
                <h3>Add New Product</h3>
                <form class="admin-form" onsubmit="addProduct(event)">
                    <input id="newName" placeholder="Product name" required>
                    <input id="newPrice" type="number" min="1" placeholder="Price" required>
                    <select id="newCategory">
                        ${categories.map(c => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("")}
                    </select>
                    <input id="newStock" type="number" min="0" value="10" placeholder="Stock">
                    <input id="newImage" placeholder="Image URL">
                    <textarea id="newDescription" placeholder="Description" required></textarea>
                    <button class="primary-btn">Add Product</button>
                </form>
            </div>

            <div class="admin-panel">
                <h3>Manage Products</h3>
                ${products.map(p => `
                    <div class="admin-row">
                        <span>${escapeHTML(p.name)} — ₹${p.price} — Stock: ${p.stock}</span>
                        <button class="danger-btn" onclick="deleteProduct(${p.id})">Delete</button>
                    </div>
                `).join("")}
            </div>

            <div class="admin-panel">
                <h3>Manage Orders</h3>
                ${orders.map(o => `
                    <div class="admin-row">
                        <span>#${o.id} — ${escapeHTML(o.customer_name)} — ₹${o.total}</span>
                        <select onchange="updateOrderStatus(${o.id}, this.value)">
                            ${["Placed", "Processing", "Shipped", "Delivered", "Cancelled"].map(s =>
                                `<option ${o.status === s ? "selected" : ""}>${s}</option>`
                            ).join("")}
                        </select>
                    </div>
                `).join("")}
            </div>`;
    } catch (error) {
        toast(error.message);
    }
}

async function addProduct(event) {
    event.preventDefault();

    try {
        await request("/products", {
            method: "POST",
            body: JSON.stringify({
                name: document.getElementById("newName").value,
                price: Number(document.getElementById("newPrice").value),
                category_id: Number(document.getElementById("newCategory").value),
                stock: Number(document.getElementById("newStock").value),
                image: document.getElementById("newImage").value,
                description: document.getElementById("newDescription").value
            })
        });
        toast("Product added.");
        showAdmin();
    } catch (error) {
        toast(error.message);
    }
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        await request("/products/" + id, { method: "DELETE" });
        toast("Product deleted.");
        showAdmin();
    } catch (error) {
        toast(error.message);
    }
}

async function updateOrderStatus(id, status) {
    try {
        await request("/admin/orders/" + id + "/status", {
            method: "PATCH",
            body: JSON.stringify({ status })
        });
        toast("Order status updated.");
    } catch (error) {
        toast(error.message);
    }
}

updateNavigation();
loadCategories();
loadProducts();
updateCartCount();
