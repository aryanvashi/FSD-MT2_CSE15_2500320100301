const Product = require('../models/Product');
const { isValidObjectId, handleControllerError } = require('../utils/errorHandler');

// POST /api/products - Add a new product
exports.createProduct = async (req, res) => {
  try {
    const { productName, category, price, stock, description } = req.body;

    if (!productName || !String(productName).trim() || !category || !String(category).trim()) {
      return res.status(400).json({ message: 'Product name and category are mandatory' });
    }
    if (price === undefined || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({ message: 'Price must be greater than zero' });
    }
    if (stock !== undefined && (!Number.isFinite(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ message: 'Stock cannot be negative' });
    }

    const product = await Product.create({
      productName: String(productName).trim(),
      category: String(category).trim(),
      price: Number(price),
      stock: stock !== undefined ? Number(stock) : 0,
      description,
    });

    return res.status(201).json(product);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// GET /api/products - Retrieve all products
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// GET /api/products/:id - Retrieve product by ID
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(product);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// PUT /api/products/:id - Update product details
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const { productName, category, price, stock, description } = req.body;
    const updates = {};

    if (productName !== undefined) {
      if (!String(productName).trim()) {
        return res.status(400).json({ message: 'Product name cannot be empty' });
      }
      updates.productName = String(productName).trim();
    }
    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({ message: 'Category cannot be empty' });
      }
      updates.category = String(category).trim();
    }
    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({ message: 'Price must be greater than zero' });
      }
      updates.price = Number(price);
    }
    if (stock !== undefined) {
      if (!Number.isFinite(Number(stock)) || Number(stock) < 0) {
        return res.status(400).json({ message: 'Stock cannot be negative' });
      }
      updates.stock = Number(stock);
    }
    if (description !== undefined) {
      updates.description = description;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json(updatedProduct);
  } catch (error) {
    return handleControllerError(res, error);
  }
};

// DELETE /api/products/:id - Delete a product
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    return handleControllerError(res, error);
  }
};
