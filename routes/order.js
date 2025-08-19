const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireAuth, requireAdmin, requireAdminOrEmployer } = require('../middlewares/authMiddleware');
const { validateOrder } = require('../middlewares/validateMiddleware');

router.post('/', requireAuth, validateOrder, orderController.create);
router.get('/', requireAuth, orderController.list);
router.get('/:id', requireAuth, orderController.getById);
router.put('/:id/cancel', requireAuth, orderController.cancelOrder);
router.put('/:id/ship', requireAuth, requireAdminOrEmployer, orderController.markShipping);
router.put('/:id/deliver', requireAuth, requireAdminOrEmployer, orderController.markDelivered);
router.delete('/:id', requireAuth, requireAdmin, orderController.softDelete);

module.exports = router;
