const router = require('express').Router();
const {
  createUserQueryResponseSSE,
} = require('../controllers/userQueryResponse');

// Public streaming endpoint (no auth required)
router.post('/stream', async (req, res) => {
  await createUserQueryResponseSSE(req, res);
});

module.exports = router;
