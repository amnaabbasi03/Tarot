const { BaseRepository } = require('./base.repository');
const { UserOTP } = require('../models/userOtp.entity');

class UserOTPRepository extends BaseRepository {
  constructor() {
    super(UserOTP);
  }

  async findByUser(userId) {
    return await this.repository.find({
      where: { user: { id: userId }, enable: true, deleted: false },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserAndOtp(userId, otp) {
    return await this.repository.findOne({
      where: {
        user: { id: userId },
        otp,
        enable: true,
        deleted: false,
        used: false,
      },
      relations: ['user'],
    });
  }

  async findLatestByUser(userId) {
    return await this.repository.findOne({
      where: { user: { id: userId }, enable: true, deleted: false },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }
}

module.exports = { UserOTPRepository };
