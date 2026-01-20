const router = require('express').Router();
const { getCurrentUserController } = require('../controllers/user');

router.get('/me', async (req, res) => {
  const userId = req.currentUser ? req.currentUser.id : null;
  const response = await getCurrentUserController(userId);
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
