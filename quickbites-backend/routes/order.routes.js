const express = require('express');
const router = express.Router();
const { Order, Cart, Restaurant, User } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { validateOrder } = require('../middleware/validation');
const { AppError } = require('../middleware/errorHandler');

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, validateOrder, async (req, res, next) => {
  try {
    const {
      items,
      deliveryAddress,
      payment,
      deliveryInstructions,
      promoCode
    } = req.body;

    // Calculate pricing
    let subtotal = 0;
    items.forEach(item => {
      let itemPrice = item.price;
      if (item.variant) itemPrice = item.variant.price;
      const addonsTotal = item.addons ? item.addons.reduce((a, b) => a + b.price, 0) : 0;
      subtotal += (itemPrice + addonsTotal) * item.quantity;
    });

    // Get restaurant for delivery fee
    const restaurant = await Restaurant.findById(items[0].restaurant);
    const deliveryFee = restaurant.pricing.deliveryFee || 0;

    // Calculate totals
    const tax = subtotal * 0.05; // 5% tax
    const platformFee = 5; // Fixed platform fee
    let discount = 0;

    // Apply promo code if provided
    if (promoCode) {
      // Add promo code logic here
      discount = 0;
    }

    const total = subtotal + tax + deliveryFee + platformFee - discount;

    // Create order
    const order = await Order.create({
      user: req.user.id,
      restaurant: items[0].restaurant,
      items: items.map(item => ({
        food: item.foodId,
        name: item.name,
        image: item.image,
        quantity: item.quantity,
        price: item.price,
        variant: item.variant,
        addons: item.addons || [],
        specialInstructions: item.specialInstructions,
        subtotal: item.subtotal
      })),
      pricing: {
        subtotal,
        tax,
        deliveryFee,
        platformFee,
        discount,
        total
      },
      deliveryAddress,
      payment,
      deliveryInstructions,
      promoCode: promoCode ? { code: promoCode, discount } : null,
      timeline: [{
        status: 'placed',
        description: 'Order placed successfully',
        timestamp: new Date()
      }]
    });

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.user.id },
      { items: [], coupon: null }
    );

    // Populate order data
    const populatedOrder = await Order.findById(order._id)
      .populate('restaurant', 'name images phone address')
      .populate('items.food', 'name images');

    // Emit socket event
    const io = req.app.get('io');
    io.to(`restaurant_${order.restaurant}`).emit('new_order', populatedOrder);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name images phone address')
      .populate('user', 'name phone')
      .populate('rider', 'user currentLocation vehicle')
      .populate('items.food', 'name images');

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check authorization
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== 'admin' &&
      req.user.role !== 'rider'
    ) {
      throw new AppError('Not authorized to view this order', 403);
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', protect, async (req, res, next) => {
  try {
    const { status, description, location } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Update status
    order.status = status;
    order.timeline.push({
      status,
      description,
      location,
      timestamp: new Date()
    });

    // Update timestamps based on status
    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
    }

    await order.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`user_${order.user}`).emit('order_status_changed', {
      orderId: order._id,
      status,
      description,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Order status updated',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/orders/:id/assign-rider
// @desc    Assign rider to order
// @access  Private (Admin)
router.put('/:id/assign-rider', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { riderId } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    order.rider = riderId;
    order.status = 'picked_up';
    order.timeline.push({
      status: 'picked_up',
      description: 'Rider assigned and order picked up',
      timestamp: new Date()
    });

    await order.save();

    res.json({
      success: true,
      message: 'Rider assigned successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.post('/:id/cancel', protect, async (req, res, next) => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check if order can be cancelled
    if (['delivered', 'cancelled'].includes(order.status)) {
      throw new AppError('Order cannot be cancelled', 400);
    }

    // Check authorization
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to cancel this order', 403);
    }

    order.status = 'cancelled';
    order.cancellation = {
      reason,
      cancelledBy: req.user.role === 'admin' ? 'system' : 'user',
      cancelledAt: new Date(),
      refundAmount: order.pricing.total
    };
    order.timeline.push({
      status: 'cancelled',
      description: `Order cancelled: ${reason}`,
      timestamp: new Date()
    });

    await order.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`restaurant_${order.restaurant}`).emit('order_cancelled', order);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/orders/:id/rate
// @desc    Rate order
// @access  Private
router.post('/:id/rate', protect, async (req, res, next) => {
  try {
    const { food, delivery, comment } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.user.toString() !== req.user.id) {
      throw new AppError('Not authorized to rate this order', 403);
    }

    if (order.status !== 'delivered') {
      throw new AppError('Can only rate delivered orders', 400);
    }

    if (order.rating && order.rating.createdAt) {
      throw new AppError('Order already rated', 400);
    }

    order.rating = {
      food,
      delivery,
      comment,
      createdAt: new Date()
    };

    await order.save();

    res.json({
      success: true,
      message: 'Rating submitted successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/orders/:id/track
// @desc    Track order
// @access  Private
router.get('/:id/track', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('rider', 'user currentLocation')
      .select('status timeline estimatedDeliveryTime rider');

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.user.toString() !== req.user.id) {
      throw new AppError('Not authorized', 403);
    }

    res.json({
      success: true,
      data: {
        status: order.status,
        timeline: order.timeline,
        estimatedDeliveryTime: order.estimatedDeliveryTime,
        riderLocation: order.rider?.currentLocation || null
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
