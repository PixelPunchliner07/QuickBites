const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Order } = require('../models');
const { protect } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// @route   POST /api/payments/create-intent
// @desc    Create Stripe payment intent
// @access  Private
router.post('/create-intent', protect, async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.user.toString() !== req.user.id) {
      throw new AppError('Not authorized', 403);
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.pricing.total * 100), // Convert to cents
      currency: 'inr',
      metadata: {
        orderId: order._id.toString(),
        userId: req.user.id
      }
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/payments/confirm
// @desc    Confirm payment and update order
// @access  Private
router.post('/confirm', protect, async (req, res, next) => {
  try {
    const { orderId, paymentIntentId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Retrieve payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      order.payment.status = 'completed';
      order.payment.transactionId = paymentIntentId;
      order.payment.paidAt = new Date();
      await order.save();

      res.json({
        success: true,
        message: 'Payment confirmed',
        data: order
      });
    } else {
      order.payment.status = 'failed';
      await order.save();

      throw new AppError('Payment failed', 400);
    }
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/payments/webhook
// @desc    Stripe webhook for payment events
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle events
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      // Update order status
      const orderId = paymentIntent.metadata.orderId;
      await Order.findByIdAndUpdate(orderId, {
        'payment.status': 'completed',
        'payment.transactionId': paymentIntent.id,
        'payment.paidAt': new Date()
      });
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      const failedOrderId = failedPayment.metadata.orderId;
      await Order.findByIdAndUpdate(failedOrderId, {
        'payment.status': 'failed'
      });
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = router;
