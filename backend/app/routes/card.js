const router = require('express').Router();
const {
  createCard,
  getCard,
  updateCard,
  deleteCard,
  getAllCards,
} = require('../controllers/card');

// Create a new card
router.post('/', async (req, res) => {
  const createdBy = req.currentUser ? req.currentUser.userName : 'SYSTEM';
  const response = await createCard(req.body, createdBy);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get all cards with filters and pagination
router.get('/', async (req, res) => {
  const page = req.query.page ? parseInt(req.query.page) : 1;
  const limit = req.query.limit ? parseInt(req.query.limit) : 10;

  if (page < 1 || limit < 1) {
    return res.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'Page and limit must be positive numbers',
      data: null,
    });
  }

  // Build filters from query params
  const filters = {};

  if (req.query.suit) {
    filters.suit = req.query.suit;
  }

  if (req.query.type) {
    filters.type = req.query.type;
  }

  if (req.query.name) {
    filters.name = req.query.name;
  }

  if (req.query.shortName) {
    filters.shortName = req.query.shortName;
  }

  if (req.query.value !== undefined) {
    filters.value = parseInt(req.query.value);
  }

  if (req.query.enable !== undefined) {
    filters.enable = req.query.enable === 'true';
  }

  if (req.query.deleted !== undefined) {
    filters.deleted = req.query.deleted === 'true';
  }

  const response = await getAllCards(filters, page, limit);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get card by ID
router.get('/:id', async (req, res) => {
  const response = await getCard(parseInt(req.params.id));
  return res.status(response.statusCode).json(response.toJSON());
});

// Update card by ID
router.put('/:id', async (req, res) => {
  const response = await updateCard(parseInt(req.params.id), req.body);
  return res.status(response.statusCode).json(response.toJSON());
});

// Delete card by ID (soft delete)
router.delete('/:id', async (req, res) => {
  const response = await deleteCard(parseInt(req.params.id));
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
