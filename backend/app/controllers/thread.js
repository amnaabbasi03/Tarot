const { logger: log } = require('../utils/log/index');
const {
  create,
  getById,
  getByIdWithResponses,
  update,
  deleteById,
  getAll,
  getByUserId,
} = require('../service/thread');
const Response = require('../utils/res/index');

async function createThread(data, userId) {
  try {
    log.info('🔍 Creating thread');

    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    const threadData = {
      ...data,
      user: { id: userId },
    };

    const thread = await create(threadData);
    log.info(`✅ Thread created: ${thread.id}`);

    return new Response('success', 201, 'Thread created successfully', thread);
  } catch (error) {
    log.error(`❌ Error creating thread: ${error.message}`);
    return new Response('error', 500, 'Failed to create thread', null);
  }
}

async function getThread(id) {
  try {
    log.info(`🔍 Fetching thread with ID: ${id}`);
    const thread = await getById(id);
    if (!thread) {
      log.warn(`❌ Thread not found: ${id}`);
      return new Response('error', 404, 'Thread not found', null);
    }
    log.info(`✅ Thread fetched: ${id}`);
    return new Response('success', 200, 'Thread fetched successfully', thread);
  } catch (error) {
    log.error(`❌ Error fetching thread: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch thread', null);
  }
}

async function getThreadWithResponses(id) {
  try {
    log.info(`🔍 Fetching thread with responses, ID: ${id}`);
    const thread = await getByIdWithResponses(id);
    if (!thread) {
      log.warn(`❌ Thread not found: ${id}`);
      return new Response('error', 404, 'Thread not found', null);
    }
    log.info(`✅ Thread with responses fetched: ${id}`);
    return new Response(
      'success',
      200,
      'Thread with responses fetched successfully',
      thread,
    );
  } catch (error) {
    log.error(`❌ Error fetching thread with responses: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to fetch thread with responses',
      null,
    );
  }
}

async function updateThread(id, updates) {
  try {
    log.info(`🔍 Updating thread with ID: ${id}`);
    const updatedThread = await update(id, updates);
    if (!updatedThread) {
      log.warn(`❌ Thread not found: ${id}`);
      return new Response('error', 404, 'Thread not found', null);
    }
    log.info(`✅ Thread updated: ${id}`);
    return new Response(
      'success',
      200,
      'Thread updated successfully',
      updatedThread,
    );
  } catch (error) {
    log.error(`❌ Error updating thread: ${error.message}`);
    return new Response('error', 500, 'Failed to update thread', null);
  }
}

async function deleteThread(id) {
  try {
    log.info(`🔍 Deleting thread with ID: ${id}`);
    const deleted = await deleteById(id);
    if (!deleted) {
      log.warn(`❌ Thread not found: ${id}`);
      return new Response('error', 404, 'Thread not found', null);
    }
    log.info(`✅ Thread deleted: ${id}`);
    return new Response('success', 200, 'Thread deleted successfully', null);
  } catch (error) {
    log.error(`❌ Error deleting thread: ${error.message}`);
    return new Response('error', 500, 'Failed to delete thread', null);
  }
}

async function getAllThreads() {
  try {
    log.info('🔍 Fetching all threads');
    const threads = await getAll();
    log.info(`✅ Fetched ${threads.length} threads`);
    return new Response(
      'success',
      200,
      'Threads fetched successfully',
      threads,
    );
  } catch (error) {
    log.error(`❌ Error fetching threads: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch threads', null);
  }
}

async function getThreadsByUserId(userId) {
  try {
    log.info(`🔍 Fetching threads for User ID: ${userId}`);
    const threads = await getByUserId(userId);
    log.info(`✅ Fetched ${threads.length} threads for User ID: ${userId}`);
    return new Response(
      'success',
      200,
      'Threads fetched successfully',
      threads,
    );
  } catch (error) {
    log.error(`❌ Error fetching threads: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch threads', null);
  }
}

module.exports = {
  createThread,
  getThread,
  getThreadWithResponses,
  updateThread,
  deleteThread,
  getAllThreads,
  getThreadsByUserId,
};
