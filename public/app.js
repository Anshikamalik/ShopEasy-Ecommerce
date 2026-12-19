
let cart = JSON.parse(localStorage.getItem("shopeasy_cart") || "[]");

let token = localStorage.getItem("shopeasy_token") || "";

let user = JSON.parse(localStorage.getItem("shopeasy_user") || "null");

let products = [];

const money = amount => "₹" + Number(amount).toLocaleString("en-IN");

const headers = () => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {})
});

// NOTIFICATION
function toast(message) {

    const element = document.getElementById("toast");

    element.textContent = message;
    element.style.display = "block";

    setTimeout(() => {
        element.style.display = "none";
    }, 2500);
}

// CART COUNT
function updateCount() {

    const count = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    document.getElementById("cartCount").textContent = count;
}

// SAVE CART
function saveCart() {

    localStorage.setItem(
        "shopeasy_cart",
        JSON.stringify(cart)
    );

    updateCount();
}

// ACCOUNT
function updateAccount() {

    const button = document.getElementById("accountBtn");

    if (user) {

        button.textContent = "Logout";

        button.onclick = logout;

    } else {

        button.textContent = "Login";

        button.onclick = showAuth;
    }
}

function logout() {

    token = "";
    user = null;

    localStorage.removeItem("shopeasy_token");
    localStorage.removeItem("shopeasy_user");

    updateAccount();

    toast("Logged out successfully");

    showPage("shop");
}

// PAGE NAVIGATION
function showPage(page) {

    const pages = [
        "shop",
        "cart",
        "auth",
        "checkout",
        "orders"
    ];

    pages.forEach(name => {

        document.getElementById(name + "Page")
            .classList.toggle("hidden", name !== page);

    });

    if (page === "shop") loadProducts();

    if (page === "cart") renderCart();

    if (page === "orders") loadOrders();

    window.scrollTo(0, 0);
}

// LOAD PRODUCTS
async function loadProducts() {

    try {

        const search =
            document.getElementById("searchInput").value;

        const category =
            document.getElementById("category").value;

        const response = await fetch(
            `/api/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
        );

        products = await response.json();

        const container =
            document.getElementById("products");

        if (!products.length) {

            container.innerHTML =
                '<div class="empty">No products found.</div>';

            return;
        }

        container.innerHTML = products.map(product => `

            <div class="product">

                <img src="${product.image || ""}"
                    alt="${product.name}"
                    onerror="this.src='https://placehold.co/600x400?text=ShopEasy'">

                <div class="product-body">

                    <small>${product.category}</small>

                    <h3>${product.name}</h3>

                    <p>${product.description}</p>

                    <div class="product-bottom">

                        <span class="price">
                            ${money(product.price)}
                        </span>

                        <button class="add-btn"
                            onclick="addToCart(${product.id})">
                            + Add to Cart
                        </button>

                    </div>

                </div>

            </div>

        `).join("");

    } catch (error) {

        toast("Unable to load products.");
        console.error(error);

    }
}

// ADD TO CART
function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {

        existing.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();

    toast("Product added to cart!");
}

// DISPLAY CART
function renderCart() {

    const container = document.getElementById("cartItems");

    const summary = document.getElementById("cartSummary");

    if (cart.length === 0) {

        container.innerHTML =
            '<div class="empty">Your shopping cart is empty!</div>';

        summary.innerHTML = "";

        return;
    }

    container.innerHTML = cart.map(item => `

        <div class="cart-row">

            <img src="${item.image}" alt="${item.name}">

            <div class="cart-info">

                <h3>${item.name}</h3>

                <p>${money(item.price)}</p>

            </div>

            <div class="qty">

                <button onclick="changeQty(${item.id}, -1)">−</button>

                ${item.quantity}

                <button onclick="changeQty(${item.id}, 1)">+</button>

            </div>

            <strong>
                ${money(item.price * item.quantity)}
            </strong>

            <button class="remove-btn"
                onclick="removeItem(${item.id})">
                Remove
            </button>

        </div>

    `).join("");

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    summary.innerHTML = `

        <div class="cart-summary">

            <h3>Order Summary</h3>

            <p>Delivery: Free</p>

            <h3>Total: ${money(total)}</h3>

            <button class="primary-btn full-width"
                onclick="beginCheckout()">
                Proceed to Checkout
            </button>

        </div>

    `;
}

// CHANGE QUANTITY
function changeQty(id, change) {

    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        removeItem(id);

        return;
    }

    saveCart();

    renderCart();
}

// REMOVE PRODUCT
function removeItem(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();

    renderCart();

    toast("Product removed");
}

// CHECKOUT
function beginCheckout() {

    if (!user) {

        toast("Please login first");

        showAuth();

        return;
    }

    showPage("checkout");
}

// LOGIN AND REGISTRATION
let registerMode = false;

function showAuth() {

    registerMode = false;

    updateAuthUI();

    showPage("auth");
}

function toggleAuth() {

    registerMode = !registerMode;

    updateAuthUI();
}

function updateAuthUI() {

    document.getElementById("authTitle").textContent =
        registerMode ? "Create Account" : "Login";

    const nameInput = document.getElementById("authName");

    nameInput.classList.toggle("hidden", !registerMode);

    nameInput.required = registerMode;

    document.getElementById("authSubmit").textContent =
        registerMode ? "Register" : "Login";

    document.getElementById("authSwitch").innerHTML =
        registerMode
            ? 'Already registered? <a href="#" onclick="toggleAuth();return false">Login</a>'
            : 'New user? <a href="#" onclick="toggleAuth();return false">Create an account</a>';

    document.getElementById("authMessage").textContent = "";
}

// SUBMIT AUTH FORM
document.getElementById("authForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const body = {

        name: document.getElementById("authName").value,

        email: document.getElementById("authEmail").value,

        password: document.getElementById("authPassword").value

    };

    try {

        const response = await fetch(
            "/api/auth/" + (registerMode ? "register" : "login"),
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(body)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        token = data.token;

        user = data.user;

        localStorage.setItem("shopeasy_token", token);

        localStorage.setItem(
            "shopeasy_user",
            JSON.stringify(user)
        );

        updateAccount();

        toast(data.message);

        showPage("shop");

    } catch (error) {

        document.getElementById("authMessage").textContent =
            error.message;
    }

});

// PLACE ORDER
document.getElementById("checkoutForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!cart.length) {
        toast("Your cart is empty");
        return;
    }

    const body = {

        items: cart.map(item => ({
            productId: item.id,
            quantity: item.quantity
        })),

        address: document.getElementById("address").value,

        phone: document.getElementById("phone").value

    };

    try {

        const response = await fetch("/api/orders", {

            method: "POST",

            headers: headers(),

            body: JSON.stringify(body)

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        cart = [];

        saveCart();

        toast("Order placed successfully!");

        showPage("orders");

    } catch (error) {

        toast(error.message);

    }

});

// ORDER HISTORY
async function loadOrders() {

    const container = document.getElementById("ordersList");

    if (!user) {

        container.innerHTML =
            '<div class="empty">Please login to view orders.</div>';

        return;
    }

    try {

        const response = await fetch("/api/orders/my", {
            headers: headers()
        });

        const orders = await response.json();

        if (!response.ok) {
            throw new Error(orders.message);
        }

        if (!orders.length) {

            container.innerHTML =
                '<div class="empty">No orders placed yet.</div>';

            return;
        }

        container.innerHTML = orders.map(order => `

            <div class="order-card">

                <h3>
                    Order #${order.id}
                </h3>

                <p>
                    Total: ${money(order.total)}
                </p>

                <p>
                    Status: ${order.status}
                </p>

                <p>
                    Date: ${order.created_at}
                </p>

                <p>
                    Payment: Cash on Delivery
                </p>

                <p>
                    Products:
                    ${order.items.map(item =>
                        item.product_name + " × " + item.quantity
                    ).join(", ")}
                </p>

                <p>
                    Address: ${order.address}
                </p>

            </div>

        `).join("");

    } catch (error) {

        container.innerHTML =
            '<div class="empty">Unable to load orders.</div>';

        console.error(error);
    }
}

// INITIALIZE WEBSITE
updateCount();

updateAccount();

loadProducts();
