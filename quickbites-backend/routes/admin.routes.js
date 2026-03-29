const express = require('express');
const router = express.Router();
const { User, Restaurant, Rider, Order, Review, Category } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// All routes are protected and require admin role
router.use(protect, authorize('admin'));

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private (Admin)
router.get('/dashboard', async (req, res, next) => {
  try {
    // Get counts
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalRestaurants = await Restaurant.countDocuments();
    const totalRiders = await Rider.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Get today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.countDocuments({ createdAt: { $gte: today } });

    // Get revenue
    const orders = await Order.find({ status: 'delivered' });
    const totalRevenue = orders.reduce((sum, order) => sum + order.pricing.total, 0);

    // Get pending approvals
    const pendingRestaurants = await Restaurant.countDocuments({ status: 'pending' });
    const pendingRiders = await Rider.countDocuments({ verificationStatus: 'pending' });

    // Recent orders
    const recentOrders = await Order.find()
      .populate('user', 'name')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalRestaurants,
          totalRiders,
          totalOrders,
          todayOrders,
          totalRevenue,
          pendingApprovals: pendingRestaurants + pendingRiders
        },
        recentOrders
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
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

// @route   PUT /api/admin/users/:id
// @desc    Update user
// @access  Private (Admin)
router.put('/users/:id', async (req, res, next) => {
  try {
    const { isActive, role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive, role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/restaurants
// @desc    Get all restaurants
// @access  Private (Admin)
router.get('/restaurants', async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const restaurants = await Restaurant.find(query)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Restaurant.countDocuments(query);

    res.json({
      success: true,
      data: {
        restaurants,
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

// @route   PUT /api/admin/restaurants/:id/approve
// @desc    Approve or reject restaurant
// @access  Private (Admin)
router.put('/restaurants/:id/approve', async (req, res, next) => {
  try {
    const { status } = req.body;

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { status, isVerified: status === 'approved' },
      { new: true }
    );

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    res.json({
      success: true,
      message: `Restaurant ${status} successfully`,
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/riders
// @desc    Get all riders
// @access  Private (Admin)
router.get('/riders', async (req, res, next) => {
  try {
    const { status, verificationStatus, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (verificationStatus) query.verificationStatus = verificationStatus;

    const riders = await Rider.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Rider.countDocuments(query);

    res.json({
      success: true,
      data: {
        riders,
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

// @route   PUT /api/admin/riders/:id/verify
// @desc    Verify or reject rider
// @access  Private (Admin)
router.put('/riders/:id/verify', async (req, res, next) => {
  try {
    const { verificationStatus } = req.body;

    const rider = await Rider.findByIdAndUpdate(
      req.params.id,
      { 
        verificationStatus,
        isVerified: verificationStatus === 'approved'
      },
      { new: true }
    );

    if (!rider) {
      throw new AppError('Rider not found', 404);
    }

    res.json({
      success: true,
      message: `Rider ${verificationStatus} successfully`,
      data: rider
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/orders
// @desc    Get all orders
// @access  Private (Admin)
router.get('/orders', async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .populate('restaurant', 'name')
      .populate('rider', 'user')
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

// @route   GET /api/admin/analytics
// @desc    Get platform analytics
// @access  Private (Admin)
router.get('/analytics', async (req, res, next) => {
  try {
    const { period = '30days' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    switch (period) {
      case '7days':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    // Get orders in period
    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate }
    });

    // Calculate metrics
    const totalRevenue = orders
      .filter(o => o.status === 'delivered')
      .reduce((sum, o) => sum + o.pricing.total, 0);

    const totalOrders = orders.length;
    const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;

    // Daily breakdown
    const dailyStats = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { orders: 0, revenue: 0 };
      }
      dailyStats[date].orders++;
      if (order.status === 'delivered') {
        dailyStats[date].revenue += order.pricing.total;
      }
    });

    // Top restaurants
    const restaurantRevenue = {};
    orders.forEach(order => {
      const restId = order.restaurant.toString();
      if (!restaurantRevenue[restId]) {
        restaurantRevenue[restId] = { orders: 0, revenue: 0 };
      }
      restaurantRevenue[restId].orders++;
      if (order.status === 'delivered') {
        restaurantRevenue[restId].revenue += order.pricing.total;
      }
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          deliveredOrders,
          cancelledOrders,
          completionRate: totalOrders > 0 ? (deliveredOrders / totalOrders * 100).toFixed(2) : 0
        },
        dailyStats,
        topRestaurants: Object.entries(restaurantRevenue)
          .sort((a, b) => b[1].revenue - a[1].revenue)
          .slice(0, 10)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/admin/categories
// @desc    Create category
// @access  Private (Admin)
router.post('/categories', async (req, res, next) => {
  try {
    const category = await Category.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/admin/categories/:id
// @desc    Update category
// @access  Private (Admin)
router.put('/categories/:id', async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/categories/:id
// @desc    Delete category
// @access  Private (Admin)
router.delete('/categories/:id', async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
