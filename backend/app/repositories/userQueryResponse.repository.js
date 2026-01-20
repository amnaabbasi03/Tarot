const { BaseRepository } = require('./base.repository');
const { UserQueryResponse } = require('../models/userQueryResponse.entity');

class UserQueryResponseRepository extends BaseRepository {
  constructor() {
    super(UserQueryResponse);
  }

  async findByUser(userId) {
    return await this.repository.find({
      where: { user: { id: userId } },
      relations: ['user'],
    });
  }

  async findBySessionId(sessionId) {
    return await this.repository.findOne({
      where: { sessionId },
      relations: ['user'],
    });
  }

  async findAllBySessionId(sessionId) {
    return await this.repository.find({
      where: { sessionId },
      relations: ['user', 'thread'],
      order: { createdAt: 'DESC' },
    });
  }
}

module.exports = { UserQueryResponseRepository };
