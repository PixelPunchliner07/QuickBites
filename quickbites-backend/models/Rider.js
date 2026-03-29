const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['license', 'aadhar', 'pan', 'insurance', 'vehicle_registration']
  },
  number: String,
  image: String,
  verified: { type: Boolean, default: false },
  expiryDate: Date
});

const earningsSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  amount: { type: Number, required: true },
  type: {
    type: String,
    enum: ['delivery', 'bonus', 'incentive', 'penalty'],
    default: 'delivery'
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  description: String
});

const riderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  vehicle: {
    type: {
      type: String,
      enum: ['bike', 'scooter', 'bicycle', 'car'],
      required: true
    },
    model: String,
    registrationNumber: { type: String, required: true },
    color: String,
    year: Number
  },
  documents: [documentSchema],
  currentLocation: {
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    updatedAt: { type: Date, default: null }
  },
  status: {
    type: String,
    enum: ['offline', 'online', 'busy', 'on_break'],
    default: 'offline'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected'],
    default: 'pending'
  },
  rating: {
    average: { type: Number, default: 5, min: 1, max: 5 },
    count: { type: Number, default: 0 }
  },
  stats: {
    totalDeliveries: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    totalDistance: { type: Number, default: 0 },
    totalHours: { type: Number, default: 0 },
    cancelledOrders: { type: Number, default: 0 },
    onTimeDeliveries: { type: Number, default: 0 }
  },
  earnings: [earningsSchema],
  workingHours: [{
    day: String,
    start: String,
    end: String,
    isWorking: { type: Boolean, default: true }
  }],
  preferredZones: [String],
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
riderSchema.index({ user: 1 });
riderSchema.index({ status: 1 });
riderSchema.index({ 'currentLocation': '2dsphere' });
riderSchema.index({ isVerified: 1 });

// Virtual for on-time percentage
riderSchema.virtual('onTimePercentage').get(function() {
  if (this.stats.totalDeliveries > 0) {
    return Math.round((this.stats.onTimeDeliveries / this.stats.totalDeliveries) * 100);
  }
  return 100;
});

// Virtual for today's earnings
riderSchema.virtual('todayEarnings').get(function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return this.earnings
    .filter(e => e.date >= today)
    .reduce((sum, e) => sum + e.amount, 0);
});

// Method to update location
riderSchema.methods.updateLocation = function(lat, lng) {
  this.currentLocation = {
    lat,
    lng,
    updatedAt: new Date()
  };
  return this.save();
};

// Method to add earnings
riderSchema.methods.addEarnings = function(amount, type, orderId, description) {
  this.earnings.push({
    date: new Date(),
    amount,
    type,
    order: orderId,
    description
  });
  this.stats.totalEarnings += amount;
  return this.save();
};

module.exports = mongoose.model('Rider', riderSchema);
