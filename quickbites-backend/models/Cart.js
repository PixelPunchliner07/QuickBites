const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  food: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Food',
    required: true
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  variant: {
    name: String,
    price: Number
  },
  addons: [{
    name: String,
    price: Number
  }],
  specialInstructions: String,
  price: {
    type: Number,
    required: true
  }
}, {
  _id: true
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  coupon: {
    code: String,
    discount: Number,
    discountType: {
      type: String,
      enum: ['percentage', 'fixed']
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for subtotal
 cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((sum, item) => {
    let itemPrice = item.price;
    if (item.variant) itemPrice = item.variant.price;
    const addonsTotal = item.addons.reduce((a, b) => a + b.price, 0);
    return sum + ((itemPrice + addonsTotal) * item.quantity);
  }, 0);
});

// Virtual for item count
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for discount amount
cartSchema.virtual('discountAmount').get(function() {
  if (!this.coupon) return 0;
  if (this.coupon.discountType === 'percentage') {
    return (this.subtotal * this.coupon.discount) / 100;
  }
  return this.coupon.discount;
});

// Virtual for total
cartSchema.virtual('total').get(function() {
  return this.subtotal - this.discountAmount;
});

module.exports = mongoose.model('Cart', cartSchema);
