const router = require('express').Router();
const {
  createStripeSession,
  createStripeSetupIntent,
  getUserSavedCards,
  chargeUserCard,
} = require('../controllers/stripe');

// Protected route - requires authentication
router.post('/create-session', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await createStripeSession(req.body, userId);
  return res.status(response.statusCode).json(response.toJSON());
});

// Create setup intent for adding cards
router.post('/create-setup-intent', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await createStripeSetupIntent(userId);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get saved cards for the authenticated user
router.get('/saved-cards', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await getUserSavedCards(userId);
  return res.status(response.statusCode).json(response.toJSON());
});

// Charge a saved card
router.post('/charge', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await chargeUserCard(req.body, userId);
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
