const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { isValidObjectId, handleControllerError } = require('../utils/errorHandler');

// POST /api/cart - Add a product to cart
exports.addToCart = async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    if (!userName || !String(userName).trim() || !productId || quantity === undefined) {
      return res.status(400).json({ message: 'userName, productId, and quantity are required' });
    }
    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than zero' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product does not exist' });
    }

    const normalizedUser = String(userName).trim();
    const existingItem = await Cart.findOne({ userName: normalizedUser, productId });

    if (existingItem) {
      const updatedQuantity = existingItem.quantity + qty;
      if (product.stock < updatedQuantity) {
        return res.status(400).json({ message: 'Insufficient product stock available' });
      }
      existingItem.quantity = updatedQuantity;
      await existingItem.save();
      return res.status(200).json(existingItem);
    }

    if (product.stock < qty) {
      return res.status(400).json({ message: 'Insufficient product stock available' });
    }

    const cartItem = await Cart.create({
      userName: normalizedUser,
      productId,
      quantity: qty,
    });

    return res.status(201).json(cartItem);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// GET /api/cart/:userName - Retrieve cart items of a user
exports.getCartByUser = async (req, res) => {
  try {
    const { userName } = req.params;
    const cartItems = await Cart.find({ userName: String(userName).trim() }).populate('productId');
    return res.status(200).json(cartItems);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// PUT /api/cart/:id - Update product quantity
exports.updateCartQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    const qty = Number(quantity);
    if (quantity === undefined || !Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than zero' });
    }

    const cartItem = await Cart.findById(id);
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      return res.status(404).json({ message: 'Associated product not found' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ message: 'Insufficient product stock available' });
    }

    cartItem.quantity = qty;
    await cartItem.save();

    return res.status(200).json(cartItem);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// DELETE /api/cart/:id - Remove an item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid cart item ID' });
    }

    const deletedItem = await Cart.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    return res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    return handleControllerError(res, error);
  }
};
