# ShopEasy – API Documentation

## 1. Introduction

This document describes the REST API endpoints provided by the ShopEasy E-Commerce Web Application.

**Base URL:**
`http://localhost:3000`

**Authentication:** JWT (JSON Web Token)

Protected endpoints require the following header:

```text
Authorization: Bearer <your_token>
```

## 2. Authentication APIs

### 2.1 Register User
**Method:** POST  
**Endpoint:** `/api/auth/register`

Creates a new customer account.

**Request Body:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test@123"
}
```

### 2.2 Login User
**Method:** POST  
**Endpoint:** `/api/auth/login`

Authenticates a user and returns an authentication token.

**Request Body:**
```json
{
  "email": "test@example.com",
  "password": "Test@123"
}
```

### 2.3 Get Current User
**Method:** GET  
**Endpoint:** `/api/auth/me`

Returns the currently authenticated user's information.

**Authentication:** Required.

## 3. Category APIs

### 3.1 Get All Categories
**Method:** GET  
**Endpoint:** `/api/categories`

Retrieves all available product categories.

### 3.2 Add Category
**Method:** POST  
**Endpoint:** `/api/categories`

Adds a new product category.

**Authentication:** Admin required.

### 3.3 Delete Category
**Method:** DELETE  
**Endpoint:** `/api/categories/:id`

Deletes a category using its ID.

**Authentication:** Admin required.

## 4. Product APIs

### 4.1 Get All Products
**Method:** GET  
**Endpoint:** `/api/products`

Retrieves available products.

**Query Parameters:**
- `search` – Search products by name.
- `category` – Filter products by category.

**Examples:**
```text
/api/products?search=phone
/api/products?category=1
```

### 4.2 Get Product by ID
**Method:** GET  
**Endpoint:** `/api/products/:id`

Retrieves details of a particular product.

### 4.3 Add Product
**Method:** POST  
**Endpoint:** `/api/products`

Adds a new product.

**Authentication:** Admin required.

### 4.4 Update Product
**Method:** PUT  
**Endpoint:** `/api/products/:id`

Updates an existing product.

**Authentication:** Admin required.

### 4.5 Delete Product
**Method:** DELETE  
**Endpoint:** `/api/products/:id`

Deletes a product.

**Authentication:** Admin required.

## 5. Shopping Cart APIs

### 5.1 Get Cart
**Method:** GET  
**Endpoint:** `/api/cart`

Retrieves the customer's cart items.

**Authentication:** Required.

### 5.2 Add Product to Cart
**Method:** POST  
**Endpoint:** `/api/cart`

Adds a product to the shopping cart.

**Authentication:** Required.

### 5.3 Update Cart Quantity
**Method:** PUT  
**Endpoint:** `/api/cart/:productId`

Updates the quantity of a cart product.

**Authentication:** Required.

### 5.4 Remove Product from Cart
**Method:** DELETE  
**Endpoint:** `/api/cart/:productId`

Removes a product from the cart.

**Authentication:** Required.

## 6. Order APIs

### 6.1 Place Order
**Method:** POST  
**Endpoint:** `/api/orders`

Places a customer order using Cash on Delivery (COD).

**Authentication:** Required.

Customers provide shipping information and the order is created using cart items.

### 6.2 Get My Orders
**Method:** GET  
**Endpoint:** `/api/orders`

Retrieves the authenticated customer's order history.

**Authentication:** Required.

### 6.3 Get Order Details
**Method:** GET  
**Endpoint:** `/api/orders/:id`

Retrieves details of a particular order.

**Authentication:** Required.

## 7. Admin APIs

### 7.1 Get All Orders
**Method:** GET  
**Endpoint:** `/api/admin/orders`

Retrieves all customer orders.

**Authentication:** Admin required.

### 7.2 Update Order Status
**Method:** PATCH  
**Endpoint:** `/api/admin/orders/:id/status`

Updates the status of a customer order.

**Authentication:** Admin required.

### 7.3 Get Dashboard Statistics
**Method:** GET  
**Endpoint:** `/api/admin/stats`

Retrieves store statistics for the admin dashboard.

**Authentication:** Admin required.

## 8. Authentication and Authorization

ShopEasy uses JSON Web Tokens (JWT) for authentication.

- Customers must log in to access protected customer APIs.
- Administrators must have admin privileges to access admin APIs.
- The token must be sent in the Authorization header.
- Passwords are stored as bcrypt hashes.

## 9. Payment Method

The application currently supports Cash on Delivery (COD). Customers can place orders by providing their shipping details without requiring an online payment gateway.

## 10. Conclusion

The ShopEasy API provides endpoints for authentication, category management, product management, shopping cart operations, order processing, and administration.

These APIs connect the frontend application with the backend server and database to provide a complete e-commerce experience.