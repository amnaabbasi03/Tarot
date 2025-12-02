const { BaseRepository } = require('./base.repository');
const { Payment } = require('../models/index');

class PaymentRepository extends BaseRepository {
  constructor() {
    super(Payment);
  }

  async findByCheckoutSessionId(checkoutSessionId) {
    return await this.repository.findOne({
      where: { checkoutSessionId },
      relations: ['user'],
    });
  }

  async findByUserId(userId) {
    return await this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findSuccessfulPayments(userId = null) {
    const where = { status: 'success' };
    if (userId) {
      where.userId = userId;
    }
    return await this.repository.find({
      where,
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateByCheckoutSessionId(checkoutSessionId, updates) {
    const payment = await this.findByCheckoutSessionId(checkoutSessionId);
    if (!payment) return null;

    Object.assign(payment, updates);
    return await this.repository.save(payment);
  }

  async getPaymentStats(userId = null) {
    const where = userId ? { userId } : {};

    const [total, successful, failed, pending] = await Promise.all([
      this.repository.count({ where }),
      this.repository.count({ where: { ...where, status: 'success' } }),
      this.repository.count({ where: { ...where, status: 'failed' } }),
      this.repository.count({ where: { ...where, status: 'pending' } }),
    ]);

    return { total, successful, failed, pending };
  }
}

module.exports = { PaymentRepository };
