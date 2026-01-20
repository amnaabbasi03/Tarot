const router = require('express').Router();
const {
  createThread,
  getThread,
  getThreadWithResponses,
  updateThread,
  deleteThread,
  getAllThreads,
  getThreadsByUserId,
} = require('../controllers/thread');

// Create a new thread
router.post('/', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await createThread(req.body, userId);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get all threads for the current user
router.get('/me', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await getThreadsByUserId(userId);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get all threads (admin)
router.get('/', async (req, res) => {
  const response = await getAllThreads();
  return res.status(response.statusCode).json(response.toJSON());
});

// Get a specific thread
router.get('/:id', async (req, res) => {
  const response = await getThread(req.params.id);
  return res.status(response.statusCode).json(response.toJSON());
});

// Get a specific thread with all responses
router.get('/:id/responses', async (req, res) => {
  const response = await getThreadWithResponses(req.params.id);
  return res.status(response.statusCode).json(response.toJSON());
});

// Update a thread
router.put('/:id', async (req, res) => {
  const response = await updateThread(req.params.id, req.body);
  return res.status(response.statusCode).json(response.toJSON());
});

// Delete a thread
router.delete('/:id', async (req, res) => {
  const response = await deleteThread(req.params.id);
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
