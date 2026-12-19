# ShopEasy – Database ER Diagram

## 1. Introduction

The Entity Relationship (ER) Diagram represents the database structure of the ShopEasy E-Commerce Web Application. It shows the main entities, their attributes, and the relationships between them.

## 2. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ CART_ITEMS : adds
    USERS ||--o{ ORDERS : places
    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ CART_ITEMS : included_in
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : included_in

    USERS {
        int id PK
        string name
        string email
        string password
        string role
    }

    CATEGORIES {
        int id PK
        string name
    }

    PRODUCTS {
        int id PK
        int category_id FK
        string name
        string description
        decimal price
        int stock
    }

    CART_ITEMS {
        int id PK
        int user_id FK
        int product_id FK
        int quantity
    }

    ORDERS {
        int id PK
        int user_id FK
        decimal total_amount
        string shipping_address
        string payment_method
        string status
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal price
    }
```

## 3. Entities Description

### Users
Stores customer and administrator account information.

### Categories
Stores different product categories.

### Products
Stores product details, prices, stock, and category information.

### Cart Items
Stores products added to a customer's shopping cart.

### Orders
Stores customer order information, shipping details, payment method, and order status.

### Order Items
Stores individual products included in each order.

## 4. Relationships

- One user can have multiple cart items.
- One user can place multiple orders.
- One category can contain multiple products.
- One product can appear in multiple cart items.
- One order can contain multiple order items.
- One product can appear in multiple order items.

## 5. Database Technology

ShopEasy uses SQLite as its database. Primary keys uniquely identify records, while foreign keys establish relationships between database tables.

## 6. Conclusion

The database design provides a structured way to manage users, products, categories, shopping carts, and customer orders. It supports the main operations of the ShopEasy E-Commerce Web Application.