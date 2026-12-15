const Order = require('../models/Order');
const Product = require('../models/Product');
const { isValidObjectId, handleControllerError } = require('../utils/errorHandler');

// POST /api/orders - Place a new order
exports.placeOrder = async (req, res) => {
  try {
    const { userName, products } = req.body;

    if (!userName || !String(userName).trim() || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: 'userName and a non-empty products array are required' });
    }

    // Aggregate quantities per productId so duplicate entries cannot bypass stock checks
    const requestedTotals = new Map();
    for (const item of products) {
      const { productId, quantity } = item || {};
      if (!productId || !isValidObjectId(productId)) {
        return res.status(400).json({ message: `Invalid product ID: ${productId}` });
      }
      const qty = Number(quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ message: 'Quantity must be greater than zero' });
      }
      const key = String(productId);
      requestedTotals.set(key, (requestedTotals.get(key) || 0) + qty);
    }

    let totalAmount = 0;
    const orderProducts = [];
    const productUpdates = [];

    for (const [productId, qty] of requestedTotals.entries()) {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${productId}` });
      }
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.productName}. Available: ${product.stock}`,
        });
      }

      totalAmount += product.price * qty;
      orderProducts.push({
        productId: product._id,
        productName: product.productName,
        price: product.price,
        quantity: qty,
      });
      productUpdates.push({ product, qty });
    }

    const order = await Order.create({
      userName: String(userName).trim(),
      products: orderProducts,
      totalAmount,
      orderStatus: 'Placed',
    });

    for (const { product, qty } of productUpdates) {
      product.stock -= qty;
      await product.save();
    }

    return res.status(201).json(order);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// GET /api/orders - Retrieve all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();
    return res.status(200).json(orders);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// GET /api/orders/:id - Retrieve order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// PUT /api/orders/:id/status - Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const allowedStatuses = ['Shipped', 'Delivered'];
    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Order status can only be updated to Shipped or Delivered' });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (error) {
    return handleControllerError(res, error);
  }
};
