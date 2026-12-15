# FSD Workshop-1 – Mid Term Assessment 2

Backend REST API for an **E-Commerce Product & Order Management System** built with **Node.js, Express.js, MongoDB, and Mongoose**.

## Project Structure

```text
├── config/db.js
├── controllers/
│   ├── productController.js
│   ├── cartController.js
│   └── orderController.js
├── models/
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── routes/
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── utils/errorHandler.js
├── postman_collection.json
└── server.js
```

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file with:
   ```env
   PORT=5000
   MONGO_URI=<your_mongodb_connection_string>
   ```
3. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Module 1: Product Management (`/api/products`)
- `POST /api/products` — Add a new product
- `GET /api/products` — Retrieve all products
- `GET /api/products/:id` — Retrieve product by ID
- `PUT /api/products/:id` — Update product details
- `DELETE /api/products/:id` — Delete a product

### Module 2: Shopping Cart Management (`/api/cart`)
- `POST /api/cart` — Add a product to cart
- `GET /api/cart/:userName` — Retrieve cart items of a user
- `PUT /api/cart/:id` — Update product quantity
- `DELETE /api/cart/:id` — Remove an item from cart

### Module 3: Order Management (`/api/orders`)
- `POST /api/orders` — Place a new order (verifies stock, calculates `totalAmount`, reduces stock, defaults status to `Placed`)
- `GET /api/orders` — Retrieve all orders
- `GET /api/orders/:id` — Retrieve order by ID
- `PUT /api/orders/:id/status` — Update order status (`Shipped` or `Delivered`)
