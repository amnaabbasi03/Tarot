const { User } = require('./user.entity');
const { Role } = require('./role.entity');
const { Permission } = require('./permission.entity');
const { ClientToken } = require('./clientToken.entity');
const { Card } = require('./card.entity');
const { Payment } = require('./payment.entity');
const { Thread } = require('./thread.entity');
const { UserQueryResponse } = require('./userQueryResponse.entity');
const { UserOTP } = require('./userOtp.entity');

module.exports = {
  User,
  Role,
  Permission,
  ClientToken,
  Card,
  Payment,
  Thread,
  UserQueryResponse,
  UserOTP,
};
