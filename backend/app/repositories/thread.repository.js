const { BaseRepository } = require('./base.repository');
const { Thread } = require('../models/thread.entity');

class ThreadRepository extends BaseRepository {
  constructor() {
    super(Thread);
  }

  async findByUser(userId) {
    return await this.repository.find({
      where: { user: { id: userId } },
      relations: ['user', 'userQueryResponses'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByIdWithResponses(id) {
    return await this.repository.findOne({
      where: { id },
      relations: ['user', 'userQueryResponses'],
      order: { userQueryResponses: { createdAt: 'ASC' } },
    });
  }
}

module.exports = { ThreadRepository };
