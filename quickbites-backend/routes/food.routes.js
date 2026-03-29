const express = require('express');
const router = express.Router();
const { Food, Restaurant } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/foods
// @desc    Get all food items
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      restaurant,
      category,
      cuisine,
      search,
      minPrice,
      maxPrice,
      dietary,
      sortBy = 'popularity'
    } = req.query;

    const query = { isAvailable: true };

    if (restaurant) query.restaurant = restaurant;
    if (category) query.category = category;
    if (cuisine) query.cuisine = cuisine;
    if (dietary) query.dietary = { $in: dietary.split(',') };
    if (search) query.$text = { $search: search };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Sort options
    const sortOptions = {};
    switch (sortBy) {
      case 'popularity':
        sortOptions.orderCount = -1;
        break;
      case 'rating':
        sortOptions['rating.average'] = -1;
        break;
      case 'price-low':
        sortOptions.price = 1;
        break;
      case 'price-high':
        sortOptions.price = -1;
        break;
      case 'newest':
        sortOptions.createdAt = -1;
        break;
      default:
        sortOptions.orderCount = -1;
    }

    const foods = await Food.find(query)
      .populate('restaurant', 'name images rating')
      .populate('category', 'name')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Food.countDocuments(query);

    res.json({
      success: true,
      data: {
        foods,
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

// @route   GET /api/foods/:id
// @desc    Get single food item
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id)
      .populate('restaurant', 'name images rating address pricing')
      .populate('category', 'name');

    if (!food) {
      throw new AppError('Food item not found', 404);
    }

    res.json({
      success: true,
      data: food
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/foods
// @desc    Create new food item
// @access  Private (Restaurant Owner)
router.post('/', protect, authorize('restaurant_owner', 'admin'), async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.body.restaurant);
    if (!restaurant) {
      throw new AppError('Restaurant not found', 404);
    }

    // Check ownership
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to add items to this restaurant', 403);
    }

    const food = await Food.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Food item created successfully',
      data: food
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/foods/:id
// @desc    Update food item
// @access  Private (Restaurant Owner)
router.put('/:id', protect, authorize('restaurant_owner', 'admin'), async (req, res, next) => {
  try {
    let food = await Food.findById(req.params.id);
    if (!food) {
      throw new AppError('Food item not found', 404);
    }

    const restaurant = await Restaurant.findById(food.restaurant);
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to update this item', 403);
    }

    food = await Food.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Food item updated successfully',
      data: food
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/foods/:id
// @desc    Delete food item
// @access  Private (Restaurant Owner)
router.delete('/:id', protect, authorize('restaurant_owner', 'admin'), async (req, res, next) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      throw new AppError('Food item not found', 404);
    }

    const restaurant = await Restaurant.findById(food.restaurant);
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to delete this item', 403);
    }

    await Food.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Food item deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/foods/popular
// @desc    Get popular food items
// @access  Public
router.get('/popular/all', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const foods = await Food.find({ isAvailable: true, isPopular: true })
      .populate('restaurant', 'name images rating')
      .sort({ orderCount: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: foods
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/foods/recommended
// @desc    Get recommended food items
// @access  Public
router.get('/recommended/all', async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const foods = await Food.find({ isAvailable: true, isRecommended: true })
      .populate('restaurant', 'name images rating')
      .sort({ rating: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: foods
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
