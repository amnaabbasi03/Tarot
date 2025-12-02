const { logger: log } = require('../utils/log/index');
const {
  create,
  update,
  softDelete,
  getById,
  getAllPaginated,
  cardExists,
  shortNameExists,
} = require('../service/card');
const Response = require('../utils/res/index');

async function createCard(cardData, createdBy = 'SYSTEM') {
  try {
    log.info(`🔍 Creating card: ${cardData.name}`);

    // Check if card already exists
    const exists = await cardExists(cardData.name);
    if (exists) {
      log.warn(`❌ Card already exists: ${cardData.name}`);
      return new Response('error', 409, 'Card already exists', null);
    }

    // Check if shortName already exists
    const shortExists = await shortNameExists(cardData.shortName);
    if (shortExists) {
      log.warn(`❌ Short name already exists: ${cardData.shortName}`);
      return new Response('error', 409, 'Short name already exists', null);
    }

    const savedCard = await create({ ...cardData, createdBy });
    log.info(`✅ Card created: ${savedCard.id}`);
    return new Response('success', 201, 'Card created successfully', savedCard);
  } catch (error) {
    log.error(`❌ Error creating card: ${error.message}`);
    return new Response('error', 500, 'Failed to create card', null);
  }
}

async function getCard(id) {
  try {
    log.info(`🔍 Fetching card with ID: ${id}`);
    const card = await getById(id);
    if (!card) {
      log.warn(`❌ Card not found: ${id}`);
      return new Response('error', 404, 'Card not found', null);
    }
    log.info(`✅ Card fetched: ${id}`);
    return new Response('success', 200, 'Card fetched successfully', card);
  } catch (error) {
    log.error(`❌ Error fetching card: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch card', null);
  }
}

async function updateCard(id, updates) {
  try {
    log.info(`🔍 Updating card with ID: ${id}`);

    // Check if updating to an existing name (different from current card)
    if (updates.name) {
      const existingCard = await cardExists(updates.name);
      if (existingCard) {
        const currentCard = await getById(id);
        if (currentCard && currentCard.name !== updates.name) {
          log.warn(`❌ Card name already exists: ${updates.name}`);
          return new Response('error', 409, 'Card name already exists', null);
        }
      }
    }

    // Check if updating to an existing shortName
    if (updates.shortName) {
      const existingShort = await shortNameExists(updates.shortName);
      if (existingShort) {
        const currentCard = await getById(id);
        if (currentCard && currentCard.shortName !== updates.shortName) {
          log.warn(`❌ Short name already exists: ${updates.shortName}`);
          return new Response('error', 409, 'Short name already exists', null);
        }
      }
    }

    const updatedCard = await update(id, updates);
    if (!updatedCard) {
      log.warn(`❌ Card not found: ${id}`);
      return new Response('error', 404, 'Card not found', null);
    }
    log.info(`✅ Card updated: ${id}`);
    return new Response(
      'success',
      200,
      'Card updated successfully',
      updatedCard,
    );
  } catch (error) {
    log.error(`❌ Error updating card: ${error.message}`);
    return new Response('error', 500, 'Failed to update card', null);
  }
}

async function deleteCard(id) {
  try {
    log.info(`🔍 Deleting card with ID: ${id}`);
    const deletedCard = await softDelete(id);
    if (!deletedCard) {
      log.warn(`❌ Card not found: ${id}`);
      return new Response('error', 404, 'Card not found', null);
    }
    log.info(`✅ Card deleted: ${id}`);
    return new Response('success', 200, 'Card deleted successfully', null);
  } catch (error) {
    log.error(`❌ Error deleting card: ${error.message}`);
    return new Response('error', 500, 'Failed to delete card', null);
  }
}

async function getAllCards(filters, page = 1, limit = 10) {
  try {
    log.info('🔍 Fetching cards with filters:', filters);

    const paginatedResult = await getAllPaginated(filters, page, limit);

    log.info(
      `✅ Fetched ${paginatedResult.data.length} cards (Page ${page}/${paginatedResult.pagination.totalPages})`,
    );

    return new Response(
      'success',
      200,
      'Cards fetched successfully',
      paginatedResult,
    );
  } catch (error) {
    log.error(`❌ Error fetching cards: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch cards', null);
  }
}

module.exports = {
  createCard,
  getCard,
  updateCard,
  deleteCard,
  getAllCards,
};
