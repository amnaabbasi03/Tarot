const { CardRepository } = require('../repositories/index');

// Initialize repository once
const cardRepo = new CardRepository();

async function create(cardData) {
  return await cardRepo.create(cardData);
}

async function getById(id) {
  return await cardRepo.findById(id);
}

async function update(id, updates) {
  return await cardRepo.update(id, updates);
}

async function getAllPaginated(filters = {}, page = 1, limit = 10) {
  return await cardRepo.findWithFilters(filters, page, limit);
}

async function cardExists(name) {
  return await cardRepo.cardExists(name);
}

async function shortNameExists(shortName) {
  return await cardRepo.shortNameExists(shortName);
}

async function softDelete(id) {
  return await cardRepo.softDelete(id);
}

module.exports = {
  create,
  getById,
  update,
  getAllPaginated,
  cardExists,
  shortNameExists,
  softDelete,
};
