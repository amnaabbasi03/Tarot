const router = require('express').Router();
const {
  createUserQueryResponse,
  createUserQueryResponseSSE,
  getUserQueryResponse,
  updateUserQueryResponse,
  deleteUserQueryResponse,
  getAllUserQueryResponses,
  getUserQueryResponsesByUserId,
} = require('../controllers/userQueryResponse');

router.post('/stream', async (req, res) => {
  await createUserQueryResponseSSE(req, res);
});

router.post('/', async (req, res) => {
  const response = await createUserQueryResponse(req, res);
  return res.status(response.statusCode).json(response.toJSON());
});

router.get('/:id', async (req, res) => {
  const response = await getUserQueryResponse(parseInt(req.params.id));
  return res.status(response.statusCode).json(response.toJSON());
});

router.put('/:id', async (req, res) => {
  const response = await updateUserQueryResponse(
    parseInt(req.params.id),
    req.body,
  );
  return res.status(response.statusCode).json(response.toJSON());
});

router.delete('/:id', async (req, res) => {
  const response = await deleteUserQueryResponse(parseInt(req.params.id));
  return res.status(response.statusCode).json(response.toJSON());
});

router.get('/', async (req, res) => {
  const response = await getAllUserQueryResponses();
  return res.status(response.statusCode).json(response.toJSON());
});

router.get('/user/:userId', async (req, res) => {
  const response = await getUserQueryResponsesByUserId(
    parseInt(req.params.userId),
  );
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
