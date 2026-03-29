const express = require('express');
const router = express.Router();
const { Review, Order, Restaurant } = require('../models');
const { protect } = require('../middleware/auth');
const { validateReview } = require('../middleware/validation');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/reviews
// @desc    Get all reviews
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { restaurant, food, page = 1, limit = 10 } = req.query;

    const query = {};
    if (restaurant) query.restaurant = restaurant;
    if (food) query.food = food;

    const reviews = await Review.find(query)
      .populate('user', 'name avatar')
      .populate('restaurant', 'name')
      .populate('food', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments(query);

    res.json({
      success: true,
      data: {
        reviews,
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

// @route   POST /api/reviews
// @desc    Create review
// @access  Private
router.post('/', protect, validateReview, async (req, res, next) => {
  try {
    const { orderId, restaurantId, foodId, rating, review, photos } = req.body;

    // Verify order exists and belongs to user
    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.user.toString() !== req.user.id) {
      throw new AppError('Not authorized to review this order', 403);
    }

    if (order.status !== 'delivered') {
      throw new AppError('Can only review delivered orders', 400);
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ order: orderId });
    if (existingReview) {
      throw new AppError('Order already reviewed', 400);
    }

    // Create review
    const newReview = await Review.create({
      user: req.user.id,
      restaurant: restaurantId,
      order: orderId,
      food: foodId,
      rating,
      review,
      photos,
      isVerified: true
    });

    // Update restaurant rating
    const restaurant = await Restaurant.findById(restaurantId);
    const allReviews = await Review.find({ restaurant: restaurantId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    restaurant.rating.average = Math.round(avgRating * 10) / 10;
    restaurant.rating.count = allReviews.length;
    await restaurant.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: newReview
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { rating, review, photos } = req.body;

    let existingReview = await Review.findById(req.params.id);
    if (!existingReview) {
      throw new AppError('Review not found', 404);
    }

    if (existingReview.user.toString() !== req.user.id) {
      throw new AppError('Not authorized to update this review', 403);
    }

    existingReview = await Review.findByIdAndUpdate(
      req.params.id,
      { rating, review, photos },
      { new: true, runValidators: true }
    );

    // Update restaurant rating
    const restaurant = await Restaurant.findById(existingReview.restaurant);
    const allReviews = await Review.find({ restaurant: existingReview.restaurant });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    restaurant.rating.average = Math.round(avgRating * 10) / 10;
    await restaurant.save();

    res.json({
      success: true,
      message: 'Review updated successfully',
      data: existingReview
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      throw new AppError('Review not found', 404);
    }

    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to delete this review', 403);
    }

    await Review.findByIdAndDelete(req.params.id);

    // Update restaurant rating
    const restaurant = await Restaurant.findById(review.restaurant);
    const allReviews = await Review.find({ restaurant: review.restaurant });
    const avgRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0;

    restaurant.rating.average = Math.round(avgRating * 10) / 10;
    restaurant.rating.count = allReviews.length;
    await restaurant.save();

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/reviews/:id/like
// @desc    Like a review
// @access  Private
router.post('/:id/like', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      throw new AppError('Review not found', 404);
    }

    // Check if already liked
    if (review.likes.includes(req.user.id)) {
      // Unlike
      review.likes = review.likes.filter(
        like => like.toString() !== req.user.id
      );
    } else {
      // Like
      review.likes.push(req.user.id);
    }

    await review.save();

    res.json({
      success: true,
      message: review.likes.includes(req.user.id) ? 'Review liked' : 'Review unliked',
      data: { likeCount: review.likes.length }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/reviews/:id/reply
// @desc    Reply to a review (restaurant owner)
// @access  Private
router.post('/:id/reply', protect, async (req, res, next) => {
  try {
    const { text } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      throw new AppError('Review not found', 404);
    }

    // Check if user is restaurant owner
    const restaurant = await Restaurant.findById(review.restaurant);
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Not authorized to reply to this review', 403);
    }

    review.replies.push({
      user: req.user.id,
      text,
      createdAt: new Date()
    });

    await review.save();

    res.json({
      success: true,
      message: 'Reply added successfully',
      data: review
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
