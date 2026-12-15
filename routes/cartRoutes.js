const express = require('express');
const router = express.Router();
const {
  addToCart,
  getCartByUser,
  updateCartQuantity,
  removeFromCart,
} = require('../controllers/cartController');

router.post('/', addToCart);
router.get('/:userName', getCartByUser);
router.put('/:id', updateCartQuantity);
router.delete('/:id', removeFromCart);

module.exports = router;
