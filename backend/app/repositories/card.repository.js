const { BaseRepository } = require('./base.repository');
const { Card } = require('../models/index');

class CardRepository extends BaseRepository {
  constructor() {
    super(Card);
  }

  async findByName(name) {
    return await this.repository.findOne({
      where: { name },
    });
  }

  async findByShortName(shortName) {
    return await this.repository.findOne({
      where: { shortName },
    });
  }

  async findWithFilters(filters = {}, page = 1, limit = 10) {
    const where = {};

    // Apply filters
    if (filters.suit) {
      where.suit = filters.suit;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.name) {
      where.name = filters.name;
    }

    if (filters.shortName) {
      where.shortName = filters.shortName;
    }

    if (filters.value !== undefined) {
      where.value = filters.value;
    }

    // Default: only show active cards (enable=true, deleted=false)
    // Unless explicitly specified otherwise
    if (filters.enable !== undefined) {
      where.enable = filters.enable;
    } else {
      where.enable = true;
    }

    if (filters.deleted !== undefined) {
      where.deleted = filters.deleted;
    } else {
      where.deleted = false;
    }

    return await this.findWithPagination(page, limit, { where });
  }

  async cardExists(name) {
    return await this.exists({ where: { name } });
  }

  async shortNameExists(shortName) {
    return await this.exists({ where: { shortName } });
  }
}

module.exports = { CardRepository };
