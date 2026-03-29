const express = require('express');
const router = express.Router();
const { Rider, Order, User } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/riders/profile
// @desc    Get rider profile
// @access  Private (Rider)
router.get('/profile', protect, authorize('rider'), async (req, res, next) => {
  try {
    const rider = await Rider.findOne({ user: req.user.id })
      .populate('user', 'name email phone avatar');

    if (!rider) {
      throw new AppError('Rider profile not found', 404);
    }

    res.json({
      success: true,
      data: rider
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/riders/profile
// @desc    Update rider profile
// @access  Private (Rider)
router.put('/profile', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { vehicle, bankDetails, emergencyContact, preferredZones } = req.body;

    const rider = await Rider.findOneAndUpdate(
      { user: req.user.id },
      { vehicle, bankDetails, emergencyContact, preferredZones },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: rider
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/riders/status
// @desc    Update rider status (online/offline/busy)
// @access  Private (Rider)
router.put('/status', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { status } = req.body;

    const rider = await Rider.findOneAndUpdate(
      { user: req.user.id },
      { 
        status,
        lastActiveAt: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: rider
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/riders/location
// @desc    Update rider location
// @access  Private (Rider)
router.put('/location', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { lat, lng } = req.body;

    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    await rider.updateLocation(lat, lng);

    // Emit location update to active order
    const activeOrder = await Order.findOne({
      rider: rider._id,
      status: { $in: ['picked_up', 'on_the_way'] }
    });

    if (activeOrder) {
      const io = req.app.get('io');
      io.to(`order_${activeOrder._id}`).emit('location_update', {
        orderId: activeOrder._id,
        location: { lat, lng },
        timestamp: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Location updated'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/riders/orders
// @desc    Get rider's delivery history
// @access  Private (Rider)
router.get('/orders', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    const query = { rider: rider._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('restaurant', 'name images address phone')
      .populate('user', 'name phone')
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

// @route   GET /api/riders/available-orders
// @desc    Get available orders for pickup
// @access  Private (Rider)
router.get('/available-orders', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;

    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    // Find orders ready for pickup
    const query = {
      status: { $in: ['ready', 'confirmed'] },
      rider: null
    };

    // If location provided, filter by restaurant proximity
    if (lat && lng) {
      // This would require geospatial query on restaurant location
      // Simplified for now
    }

    const orders = await Order.find(query)
      .populate('restaurant', 'name images address phone')
      .populate('user', 'name phone')
      .sort({ createdAt: 1 })
      .limit(20);

    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/riders/orders/:orderId/accept
// @desc    Accept order for delivery
// @access  Private (Rider)
router.put('/orders/:orderId/accept', protect, authorize('rider'), async (req, res, next) => {
  try {
    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.rider) {
      throw new AppError('Order already assigned to another rider', 400);
    }

    // Assign rider
    order.rider = rider._id;
    order.status = 'picked_up';
    order.timeline.push({
      status: 'picked_up',
      description: `Order picked up by ${req.user.name}`,
      timestamp: new Date()
    });

    await order.save();

    // Update rider status
    rider.status = 'busy';
    await rider.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`user_${order.user}`).emit('order_status_changed', {
      orderId: order._id,
      status: 'picked_up',
      rider: {
        id: rider._id,
        name: req.user.name,
        phone: req.user.phone
      }
    });

    res.json({
      success: true,
      message: 'Order accepted',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/riders/orders/:orderId/status
// @desc    Update order delivery status
// @access  Private (Rider)
router.put('/orders/:orderId/status', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { status } = req.body;

    const rider = await Rider.findOne({ user: req.user.id });
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.rider.toString() !== rider._id.toString()) {
      throw new AppError('Not authorized to update this order', 403);
    }

    order.status = status;
    order.timeline.push({
      status,
      description: status === 'on_the_way' ? 'Rider on the way' : 'Order delivered',
      timestamp: new Date()
    });

    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
      rider.status = 'online';
      rider.stats.totalDeliveries++;
      rider.stats.totalRevenue += order.pricing.deliveryFee;
      await rider.save();
    }

    await order.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`user_${order.user}`).emit('order_status_changed', {
      orderId: order._id,
      status,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Status updated',
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/riders/earnings
// @desc    Get rider earnings
// @access  Private (Rider)
router.get('/earnings', protect, authorize('rider'), async (req, res, next) => {
  try {
    const { period = '7days' } = req.query;

    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case '7days':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(endDate.getDate() - 30);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    // Filter earnings
    const earnings = rider.earnings.filter(e => e.date >= startDate && e.date <= endDate);

    const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
    const deliveryEarnings = earnings.filter(e => e.type === 'delivery').reduce((sum, e) => sum + e.amount, 0);
    const bonusEarnings = earnings.filter(e => e.type === 'bonus' || e.type === 'incentive').reduce((sum, e) => sum + e.amount, 0);

    res.json({
      success: true,
      data: {
        summary: {
          total: totalEarnings,
          deliveries: deliveryEarnings,
          bonuses: bonusEarnings
        },
        earnings: earnings.sort((a, b) => b.date - a.date)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/riders/stats
// @desc    Get rider statistics
// @access  Private (Rider)
router.get('/stats', protect, authorize('rider'), async (req, res, next) => {
  try {
    const rider = await Rider.findOne({ user: req.user.id });
    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    // Get this week's deliveries
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const weekDeliveries = await Order.countDocuments({
      rider: rider._id,
      status: 'delivered',
      createdAt: { $gte: weekStart }
    });

    res.json({
      success: true,
      data: {
        totalDeliveries: rider.stats.totalDeliveries,
        totalEarnings: rider.stats.totalEarnings,
        totalDistance: rider.stats.totalDistance,
        rating: rider.rating,
        weekDeliveries,
        onTimePercentage: rider.onTimePercentage
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
