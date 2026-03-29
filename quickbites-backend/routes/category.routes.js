const express = require('express');
const router = express.Router();
const { Category } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { featured, parent } = req.query;

    const query = { isActive: true };
    if (featured) query.featured = featured === 'true';
    if (parent) query.parent = parent;
    else query.parent = null; // Get only top-level categories by default

    const categories = await Category.find(query)
      .sort({ displayOrder: 1, name: 1 });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/categories/:slug
// @desc    Get single category by slug
// @access  Public
router.get('/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ 
      slug: req.params.slug,
      isActive: true 
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    // Get subcategories
    const subcategories = await Category.find({ 
      parent: category._id,
      isActive: true 
    });

    res.json({
      success: true,
      data: {
        category,
        subcategories
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/categories/:id/subcategories
// @desc    Get subcategories
// @access  Public
router.get('/:id/subcategories', async (req, res, next) => {
  try {
    const subcategories = await Category.find({
      parent: req.params.id,
      isActive: true
    }).sort({ displayOrder: 1 });

    res.json({
      success: true,
      data: subcategories
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
