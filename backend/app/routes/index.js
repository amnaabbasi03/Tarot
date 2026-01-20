const router = require('express').Router();

router.use('/role', require('./role'));
router.use('/permission', require('./permission'));
router.use('/user', require('./user'));
router.use('/auth', require('./auth'));
router.use('/cards', require('./card'));
router.use('/stripe', require('./stripe'));
router.use('/tarot-ai', require('./userQueryResponse'));
router.use('/threads', require('./thread'));

module.exports = router;
