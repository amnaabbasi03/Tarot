const { ThreadRepository } = require('../repositories/index');

const threadRepo = new ThreadRepository();

async function create(data) {
  return await threadRepo.create(data);
}

async function getById(id) {
  return await threadRepo.findById(id, ['user', 'userQueryResponses']);
}

async function getByIdWithResponses(id) {
  return await threadRepo.findByIdWithResponses(id);
}

async function update(id, updates) {
  return await threadRepo.update(id, updates);
}

async function deleteById(id) {
  return await threadRepo.delete(id);
}

async function getAll() {
  return await threadRepo.findAll();
}

async function getByUserId(userId) {
  return await threadRepo.findByUser(userId);
}

module.exports = {
  create,
  getById,
  getByIdWithResponses,
  update,
  deleteById,
  getAll,
  getByUserId,
};
