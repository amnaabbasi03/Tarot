const router = require('express').Router();

router.use('/role', require('./role'));
router.use('/permission', require('./permission'));
router.use('/user', require('./auth'));
router.use('/auth', require('./auth'));
router.use('/cards', require('./card'));
router.use('/stripe', require('./stripe'));

module.exports = router;
