const router = require('express').Router();
const {
  signupController,
  loginController,
  verifyOTPController,
} = require('../controllers/auth');

router.post('/signup', async (req, res) => {
  const response = await signupController(req.body);
  return res.status(response.statusCode).json(response.toJSON());
});

router.post('/login', async (req, res) => {
  const { email } = req.body;
  const response = await loginController(email);
  return res.status(response.statusCode).json(response.toJSON());
});

router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const response = await verifyOTPController(email, otp);
  return res.status(response.statusCode).json(response.toJSON());
});

module.exports = router;
