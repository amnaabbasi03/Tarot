const { PaymentRepository } = require('../repositories/index');

// Initialize repository once
const paymentRepo = new PaymentRepository();

async function createPayment(paymentData) {
  return await paymentRepo.create(paymentData);
}

async function getById(id) {
  return await paymentRepo.findById(id);
}

async function getByCheckoutSessionId(checkoutSessionId) {
  return await paymentRepo.findByCheckoutSessionId(checkoutSessionId);
}

async function getByUserId(userId) {
  return await paymentRepo.findByUserId(userId);
}

async function updatePayment(id, updates) {
  return await paymentRepo.update(id, updates);
}

async function updateByCheckoutSessionId(checkoutSessionId, updates) {
  return await paymentRepo.updateByCheckoutSessionId(
    checkoutSessionId,
    updates,
  );
}

async function getPaymentStats(userId = null) {
  return await paymentRepo.getPaymentStats(userId);
}

module.exports = {
  createPayment,
  getById,
  getByCheckoutSessionId,
  getByUserId,
  updatePayment,
  updateByCheckoutSessionId,
  getPaymentStats,
};
