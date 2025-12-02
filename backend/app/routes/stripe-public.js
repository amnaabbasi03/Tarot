const router = require('express').Router();
const { stripeCallback } = require('../controllers/stripe');

// Public route - no authentication required
// This is for Stripe webhooks
router.post('/', async (req, res) => {
  const response = await stripeCallback(req);
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
