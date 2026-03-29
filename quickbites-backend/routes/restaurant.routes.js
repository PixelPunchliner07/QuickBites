const express = require('express');
const router = express.Router();
const { Restaurant, Food, Order, Review } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/restaurants
// @desc    Get all restaurants
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      cuisine,
      rating,
      sortBy = 'rating',
      search,
      lat,
      lng,
      radius = 5000
    } = req.query;

    const query = { isActive: true, status: 'approved' };

    // Filter by cuisine
    if (cuisine) {
      query.cuisine = { $in: cuisine.split(',') };
    }

    // Filter by rating
    if (rating) {
      query['rating.average'] = { $gte: parseFloat(rating) };
    }

    // Search
    if (search) {
      query.$text = { $search: search };
    }

    // Sort options
    const sortOptions = {};
    switch (sortBy) {
      case 'rating':
        sortOptions['rating.average'] = -1;
        break;
      case 'newest':
        sortOptions.createdAt = -1;
        break;
      case 'deliveryTime':
        sortOptions['preparationTime.max'] = 1;
        break;
      default:
        sortOptions['rating.average'] = -1;
    }

    let restaurants;
    let total;

    // If location provided, use geospatial query
    if (lat && lng) {
      restaurants = await Restaurant.find({
        ...query,
        'address.coordinates': {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: parseInt(radius)
          }
        }
      })
        .sort(sortOptions)
        .limit(limit * 1)
        .skip((page - 1) * limit);

      total = await Restaurant.countDocuments({
        ...query,
        'address.coordinates': {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: parseInt(radius)
          }
        }
      });
    } else {
      restaurants = await Restaurant.find(query)
        .sort(sortOptions)
        .limit(limit * 1)
        .skip((page - 1) * limit);

      total = await Restaurant.countDocuments(query);
    }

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

// @route   GET /api/restaurants/:id
// @desc    Get single restaurant
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('menuItems')
      .populate('reviews');

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    // Get menu items
    const menuItems = await Food.find({ restaurant: req.params.id, isAvailable: true })
      .sort({ isPopular: -1, orderCount: -1 });

    // Get reviews
    const reviews = await Review.find({ restaurant: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        restaurant,
        menuItems,
        reviews
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/restaurants
// @desc    Create new restaurant
// @access  Private (Restaurant Owner)
router.post('/', protect, authorize('restaurant_owner', 'admin'), async (req, res, next) => {
  try {
    const restaurantData = {
      ...req.body,
      owner: req.user.id
    };

    const restaurant = await Restaurant.create(restaurantData);

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/restaurants/:id
// @desc    Update restaurant
// @access  Private (Owner or Admin)
router.put('/:id', protect, async (req, res, next) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    // Check ownership
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to update this restaurant', 403);
    }

    restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Restaurant updated successfully',
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/restaurants/:id/menu
// @desc    Get restaurant menu
// @access  Public
router.get('/:id/menu', async (req, res, next) => {
  try {
    const { category, search, dietary } = req.query;

    const query = { restaurant: req.params.id, isAvailable: true };

    if (category) query.category = category;
    if (dietary) query.dietary = { $in: dietary.split(',') };
    if (search) query.$text = { $search: search };

    const menuItems = await Food.find(query)
      .populate('category', 'name')
      .sort({ isPopular: -1, isRecommended: -1, orderCount: -1 });

    // Group by category
    const groupedMenu = menuItems.reduce((acc, item) => {
      const categoryName = item.category?.name || 'Other';
      if (!acc[categoryName]) acc[categoryName] = [];
      acc[categoryName].push(item);
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        items: menuItems,
        grouped: groupedMenu
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/restaurants/:id/orders
// @desc    Get restaurant orders
// @access  Private (Owner)
router.get('/:id/orders', protect, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized', 403);
    }

    const query = { restaurant: req.params.id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('user', 'name phone')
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

// @route   GET /api/restaurants/:id/analytics
// @desc    Get restaurant analytics
// @access  Private (Owner)
router.get('/:id/analytics', protect, async (req, res, next) => {
  try {
    const { period = '7days' } = req.query;

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized', 403);
    }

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
        startDate.setDate(endDate.getDate() - 7);
    }

    // Get orders in period
    const orders = await Order.find({
      restaurant: req.params.id,
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $in: ['delivered', 'completed'] }
    });

    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.pricing.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Daily breakdown
    const dailyStats = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { orders: 0, revenue: 0 };
      }
      dailyStats[date].orders++;
      dailyStats[date].revenue += order.pricing.total;
    });

    // Top items
    const itemCounts = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const itemId = item.food.toString();
        if (!itemCounts[itemId]) {
          itemCounts[itemId] = { name: item.name, count: 0, revenue: 0 };
        }
        itemCounts[itemId].count += item.quantity;
        itemCounts[itemId].revenue += item.subtotal;
      });
    });

    const topItems = Object.values(itemCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          avgOrderValue
        },
        dailyStats,
        topItems
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/restaurants/:id/status
// @desc    Update restaurant status (open/close)
// @access  Private (Owner)
router.put('/:id/status', protect, async (req, res, next) => {
  try {
    const { isActive } = req.body;

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized', 403);
    }

    restaurant.isActive = isActive;
    await restaurant.save();

    res.json({
      success: true,
      message: `Restaurant ${isActive ? 'opened' : 'closed'} successfully`,
      data: restaurant
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
