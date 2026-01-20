const router = require('express').Router();
const { handleWebhook } = require('../controllers/userQueryResponse');
const { logger: log } = require('../utils/log/index');

// Test endpoint to verify route is accessible
router.get('/', async (req, res) => {
  log.info('✅ Webhook endpoint is accessible');
  return res.status(200).json({
    status: 'success',
    message: 'Webhook endpoint is accessible',
    endpoint: '/api/webhook/user-query-response',
    method: 'POST',
  });
});

// Public route - no authentication required
// This is for webhook callbacks
router.post('/', async (req, res) => {
  try {
    log.info('📥 Webhook request received', {
      method: req.method,
      url: req.originalUrl || req.url,
      headers: {
        'content-type': req.headers['content-type'],
        'user-agent': req.headers['user-agent'],
      },
      bodyKeys: Object.keys(req.body || {}),
    });

    const response = await handleWebhook(req);

    log.info('📤 Webhook response', {
      statusCode: response.statusCode,
      message: response.message,
    });

    return res.status(response.statusCode).json(response.toJSON());
  } catch (error) {
    log.error('❌ Error in webhook route handler:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message,
    });
  }
});

module.exports = router;
