const { UserRepository } = require('./user.repository');
const { RoleRepository } = require('./role.repository');
const { PermissionRepository } = require('./permission.repository');
const { ClientTokenRepository } = require('./clientToken.repository');
const { CardRepository } = require('./card.repository');
const { PaymentRepository } = require('./payment.repository');
const {
  UserQueryResponseRepository,
} = require('./userQueryResponse.repository');
const { ThreadRepository } = require('./thread.repository');
const { UserOTPRepository } = require('./userOtp.repository');

module.exports = {
  UserRepository,
  RoleRepository,
  PermissionRepository,
  ClientTokenRepository,
  CardRepository,
  PaymentRepository,
  UserQueryResponseRepository,
  ThreadRepository,
  UserOTPRepository,
};
