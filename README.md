# ShopEasy – E-Commerce Web Application

A responsive full-stack e-commerce web application that provides customers with a convenient online shopping experience. Users can browse products, search and filter items, manage their shopping cart, place Cash on Delivery (COD) orders, and track their orders.

ShopEasy also provides an admin dashboard to manage products, categories, orders, and store statistics.

## 1. Project Overview

**Project Name:** ShopEasy – E-Commerce Web Application

**Project Type:** Full-Stack Web Application

**Purpose:** To develop an online shopping platform where customers can easily explore products, add items to their cart, and place orders through a simple and user-friendly interface.

## 2. Key Features

### Customer Features
- User registration and login.
- Secure password hashing.
- Browse available products.
- Search products by name.
- Filter products by category.
- Add products to the shopping cart.
- Update product quantities in the cart.
- Remove products from the cart.
- Checkout with shipping details.
- Cash on Delivery (COD) payment option.
- View previous orders and order details.

### Admin Features
- Admin authentication.
- Admin dashboard.
- Add, update, and delete products through the backend API.
- Manage product categories through the backend API.
- View customer orders.
- Update order status.
- View store statistics.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework and APIs |
| SQLite | Database |
| Better-SQLite3 | Database connectivity |
| bcrypt | Password hashing |
| JSON Web Token (JWT) | User authentication |
| CORS | Cross-origin resource sharing |

## 4. Project Folder Structure

```text
ShopEasy/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── src/
│   ├── database.js
│   └── middleware.js
│
├── schema.sql
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## 5. Installation and Setup

Follow these steps to run the project locally.

### Prerequisites
- Node.js installed.
- npm installed.
- Visual Studio Code or any code editor.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Anshikamalik/ShopEasy-Ecommerce.git
```

### Step 2: Navigate to the Project Folder

```bash
cd ShopEasy-Ecommerce
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Application

```bash
npm start
```

### Step 5: Open the Website

Open the following URL in your browser:

```text
http://localhost:3000
```

The application will start running locally.

## 6. Database Design

ShopEasy uses SQLite as its database.

The database schema is defined in `schema.sql`, and database initialization and sample data creation are handled by `src/database.js`.

The main database tables are:

- **users:** Stores customer and administrator account information.
- **categories:** Stores product categories.
- **products:** Stores product details, prices, and stock information.
- **cart_items:** Stores products added to customers' carts.
- **orders:** Stores customer order and shipping information.
- **order_items:** Stores individual products included in orders.

The application initializes sample categories and products and creates an administrator account when required.

## 7. Admin Login

The application creates a default administrator account during database initialization.

**Demo credentials:**

- Email: `admin@shopeasy.com`
- Password: `Admin@123`

Use these credentials to access the admin functionality.

**Security note:** Change the default administrator password before using the application in a real environment. Do not share production credentials publicly.

## 8. API Overview

The backend provides REST APIs for the following operations:

| Module | Operations |
|---|---|
| Authentication | Register, Login, Get Profile |
| Categories | View, Add, Delete |
| Products | View, Search, Filter, Add, Update, Delete |
| Cart | View, Add, Update, Remove |
| Orders | Place Order, View Order History, View Order Details |
| Admin | View Orders, Update Order Status, View Statistics |

Protected APIs use JWT authentication through the Authorization header:

```text
Authorization: Bearer <your_token>
```

For complete endpoint details and request examples, refer to `API_DOCUMENTATION.md`.

## 9. Security Features

- Passwords are hashed using bcrypt.
- JWT-based authentication is used for protected routes.
- Admin-only operations are protected through authorization middleware.
- Database operations use parameterized queries.
- Server-side validation is applied to important operations.
- Local database and environment files should not be committed to GitHub.

## 10. Screenshots

Add actual screenshots of the running application in a folder named `screenshots`.

Suggested screenshots:

### Homepage
The homepage displays the available products with search and category filtering options.

### User Authentication
Users can register and log in to access their accounts.

### Shopping Cart
Customers can add products, update quantities, and remove products from their cart.

### Checkout
Customers can enter shipping details and place orders using Cash on Delivery.

### My Orders
Customers can view their order history and order details.

### Admin Dashboard
The administrator can view store statistics, manage products, and monitor customer orders.


## 11. Future Enhancements

- Online payment gateway integration.
- Product reviews and ratings.
- Wishlist functionality.
- Product pagination and sorting.
- Improved product management interface.
- User profile management.
- Email notifications for order updates.

## 12. Conclusion

ShopEasy demonstrates the development of a full-stack e-commerce web application using modern web technologies. It integrates frontend design, backend API development, database management, authentication, shopping cart functionality, and order processing into a single application.

The project provides practical experience in developing and managing a complete web-based shopping platform.

## 13. Repository

**GitHub:** https://github.com/Anshikamalik/ShopEasy-Ecommerce

---

**Project:** ShopEasy – E-Commerce Web Application  
**Developed as:** Internship Project
