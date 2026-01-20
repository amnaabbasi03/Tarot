const { logger: log } = require('../utils/log/index');
const { getUserWithRoles } = require('../service/user');
const Response = require('../utils/res/index');

async function getCurrentUserController(userId) {
  try {
    log.info(`🔍 Retrieving current user with ID: ${userId}`);

    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    const user = await getUserWithRoles(userId);

    if (!user) {
      log.warn(`❌ User not found with ID: ${userId}`);
      return new Response('error', 404, 'User not found', null);
    }

    // Remove sensitive data before returning
    const { password, ...userWithoutPassword } = user;

    log.info(`✅ Current user retrieved: ${user.userName}`);
    return new Response(
      'success',
      200,
      'Current user retrieved successfully',
      userWithoutPassword,
    );
  } catch (error) {
    log.error(`❌ Error retrieving current user: ${error.message}`);
    return new Response('error', 500, 'Failed to retrieve current user', null);
  }
}

module.exports = {
  getCurrentUserController,
};
