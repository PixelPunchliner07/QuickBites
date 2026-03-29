const express = require('express');
const router = express.Router();
const { User, Cart, Order, Restaurant, Review } = require('../models');
const { protect } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/users/addresses
// @desc    Get user addresses
// @access  Private
router.get('/addresses', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/users/addresses
// @desc    Add new address
// @access  Private
router.post('/addresses', protect, async (req, res, next) => {
  try {
    const { label, street, city, state, zipCode, coordinates, isDefault } = req.body;

    const user = await User.findById(req.user.id);

    // If setting as default, remove default from other addresses
    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push({
      label,
      street,
      city,
      state,
      zipCode,
      coordinates,
      isDefault
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/users/addresses/:id
// @desc    Update address
// @access  Private
router.put('/addresses/:id', protect, async (req, res, next) => {
  try {
    const { label, street, city, state, zipCode, coordinates, isDefault } = req.body;

    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);

    if (!address) {
      throw new AppError('Address not found', 404);
    }

    // If setting as default, remove default from other addresses
    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    address.label = label || address.label;
    address.street = street || address.street;
    address.city = city || address.city;
    address.state = state || address.state;
    address.zipCode = zipCode || address.zipCode;
    address.coordinates = coordinates || address.coordinates;
    address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;

    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/users/addresses/:id
// @desc    Delete address
// @access  Private
router.delete('/addresses/:id', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);

    if (!address) {
      throw new AppError('Address not found', 404);
    }

    address.remove();
    await user.save();

    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: user.addresses
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/users/favorites
// @desc    Get favorite restaurants
// @access  Private
router.get('/favorites', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'name images rating cuisine pricing deliveryTime');

    res.json({
      success: true,
      data: user.favorites
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/users/favorites/:restaurantId
// @desc    Add restaurant to favorites
// @access  Private
router.post('/favorites/:restaurantId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const restaurantId = req.params.restaurantId;

    // Check if already in favorites
    if (user.favorites.includes(restaurantId)) {
      throw new AppError('Restaurant already in favorites', 400);
    }

    user.favorites.push(restaurantId);
    await user.save();

    res.json({
      success: true,
      message: 'Added to favorites',
      data: user.favorites
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/users/favorites/:restaurantId
// @desc    Remove restaurant from favorites
// @access  Private
router.delete('/favorites/:restaurantId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const restaurantId = req.params.restaurantId;

    user.favorites = user.favorites.filter(
      fav => fav.toString() !== restaurantId
    );
    await user.save();

    res.json({
      success: true,
      message: 'Removed from favorites',
      data: user.favorites
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/users/orders
// @desc    Get user order history
// @access  Private
router.get('/orders', protect, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.user.id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('restaurant', 'name images address')
      .populate('rider', 'user currentLocation')
      .populate('items.food', 'name images')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/users/cart
// @desc    Get user cart
// @access  Private
router.get('/cart', protect, async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate('items.food', 'name images price discountedPrice')
      .populate('items.restaurant', 'name images');

    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/users/cart
// @desc    Add item to cart
// @access  Private
router.post('/cart', protect, async (req, res, next) => {
  try {
    const { foodId, restaurantId, quantity, variant, addons, specialInstructions } = req.body;

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    // Check if item from different restaurant exists
    if (cart.items.length > 0) {
      const existingRestaurant = cart.items[0].restaurant.toString();
      if (existingRestaurant !== restaurantId) {
        // Clear cart if adding from different restaurant
        cart.items = [];
      }
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.food.toString() === foodId &&
      JSON.stringify(item.variant) === JSON.stringify(variant) &&
      JSON.stringify(item.addons) === JSON.stringify(addons)
    );

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        food: foodId,
        restaurant: restaurantId,
        quantity,
        variant,
        addons,
        specialInstructions,
        price: req.body.price
      });
    }

    await cart.save();

    cart = await Cart.findById(cart._id)
      .populate('items.food', 'name images price discountedPrice')
      .populate('items.restaurant', 'name images');

    res.json({
      success: true,
      message: 'Item added to cart',
      data: cart
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/users/cart/:itemId
// @desc    Update cart item quantity
// @access  Private
router.put('/cart/:itemId', protect, async (req, res, next) => {
  try {
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      throw new AppError('Item not found in cart', 404);
    }

    if (quantity <= 0) {
      item.remove();
    } else {
      item.quantity = quantity;
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.food', 'name images price discountedPrice')
      .populate('items.restaurant', 'name images');

    res.json({
      success: true,
      message: 'Cart updated',
      data: updatedCart
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/users/cart/:itemId
// @desc    Remove item from cart
// @access  Private
router.delete('/cart/:itemId', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    cart.items = cart.items.filter(
      item => item._id.toString() !== req.params.itemId
    );

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.food', 'name images price discountedPrice')
      .populate('items.restaurant', 'name images');

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: updatedCart
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/users/cart
// @desc    Clear cart
// @access  Private
router.delete('/cart', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (cart) {
      cart.items = [];
      cart.coupon = null;
      await cart.save();
    }

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/users/reviews
// @desc    Get user's reviews
// @access  Private
router.get('/reviews', protect, async (req, res, next) => {
  try {
    const reviews = await Review.find({ user: req.user.id })
      .populate('restaurant', 'name images')
      .populate('food', 'name images')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
