const { UserQueryResponseRepository } = require('../repositories/index');

const userQueryResponseRepo = new UserQueryResponseRepository();

async function create(data) {
  return await userQueryResponseRepo.create(data);
}

async function getById(id) {
  return await userQueryResponseRepo.findById(id, ['user']);
}

async function update(id, updates) {
  return await userQueryResponseRepo.update(id, updates);
}

async function deleteById(id) {
  return await userQueryResponseRepo.delete(id);
}

async function getAll() {
  return await userQueryResponseRepo.findAll();
}

async function getByUserId(userId) {
  return await userQueryResponseRepo.findByUser(userId);
}

async function findBySessionId(sessionId) {
  return await userQueryResponseRepo.findBySessionId(sessionId);
}

async function updateBySessionId(sessionId, updates) {
  const response = await userQueryResponseRepo.findBySessionId(sessionId);
  if (!response) {
    return null;
  }
  return await userQueryResponseRepo.update(response.id, updates);
}

async function updateAllBySessionId(sessionId, updates) {
  const responses = await userQueryResponseRepo.findAllBySessionId(sessionId);
  if (!responses || responses.length === 0) {
    return [];
  }

  // Update all matching records
  const updatedResponses = [];
  for (const response of responses) {
    const updated = await userQueryResponseRepo.update(response.id, updates);
    if (updated) {
      updatedResponses.push(updated);
    }
  }

  return updatedResponses;
}

module.exports = {
  create,
  getById,
  update,
  deleteById,
  getAll,
  getByUserId,
  findBySessionId,
  updateBySessionId,
  updateAllBySessionId,
};
