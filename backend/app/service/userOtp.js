const { UserOTPRepository } = require('../repositories/index');

const userOtpRepo = new UserOTPRepository();

async function create(data) {
  return await userOtpRepo.create(data);
}

async function getById(id) {
  return await userOtpRepo.findById(id, ['user']);
}

async function update(id, updates) {
  return await userOtpRepo.update(id, updates);
}

async function deleteById(id) {
  return await userOtpRepo.delete(id);
}

async function getAll() {
  return await userOtpRepo.findAll();
}

async function getByUserId(userId) {
  return await userOtpRepo.findByUser(userId);
}

async function findByUserAndOtp(userId, otp) {
  return await userOtpRepo.findActiveByUserAndOtp(userId, otp);
}

async function getLatestByUserId(userId) {
  return await userOtpRepo.findLatestByUser(userId);
}

module.exports = {
  create,
  getById,
  update,
  deleteById,
  getAll,
  getByUserId,
  findByUserAndOtp,
  getLatestByUserId,
};
