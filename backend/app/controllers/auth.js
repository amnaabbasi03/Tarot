const { logger: log } = require('../utils/log/index');
const {
  signup,
  login,
  verifyOTP,
  getUserDetailsByToken,
  getBasicTokenByClientId,
} = require('../service/auth');
const Response = require('../utils/res/index');

async function signupController(userData) {
  try {
    // Validate required fields
    if (!userData.email || userData.email.trim() === '') {
      log.warn('❌ Email is required');
      return new Response('error', 400, 'Email is required', null);
    }

    if (!userData.firstName || userData.firstName.trim() === '') {
      log.warn('❌ First name is required');
      return new Response('error', 400, 'First name is required', null);
    }

    log.info(`🔍 Signing up user: ${userData.email}`);
    const result = await signup(userData);
    if (!result) {
      log.warn(`❌ User already exists: ${userData.email}`);
      return new Response('error', 409, 'User already exists', null);
    }
    log.info(`✅ User signed up: ${result.user.email}`);
    return new Response('success', 201, 'User signed up successfully', result);
  } catch (error) {
    log.error(`❌ Error during signup: ${error.message}`);
    return new Response('error', 500, 'Failed to sign up user', null);
  }
}

async function loginController(email) {
  try {
    log.info(`🔍 Logging in user with email: ${email}`);
    const result = await login(email);
    if (!result) {
      log.warn(`❌ User not found for email: ${email}`);
      return new Response('error', 404, 'User not found', null);
    }
    log.info(`✅ OTP sent to user: ${email}`);
    return new Response('success', 200, 'OTP sent to your email', result);
  } catch (error) {
    log.error(`❌ Error during login: ${error.message}`);
    return new Response('error', 500, 'Failed to send OTP', null);
  }
}

async function verifyOTPController(email, otp) {
  try {
    log.info(`🔍 Verifying OTP for email: ${email}`);
    const result = await verifyOTP(email, otp);
    if (!result) {
      log.warn(`❌ Invalid or expired OTP for email: ${email}`);
      return new Response('error', 401, 'Invalid or expired OTP', null);
    }
    log.info(`✅ OTP verified successfully for user: ${email}`);
    return new Response('success', 200, 'OTP verified successfully', result);
  } catch (error) {
    log.error(`❌ Error during OTP verification: ${error.message}`);
    return new Response('error', 500, 'Failed to verify OTP', null);
  }
}

async function getUserDetailsByTokenController(token) {
  try {
    log.info(`🔍 Retrieving user details for token: ${token}`);
    const result = await getUserDetailsByToken(token);
    if (!result) {
      log.warn(`❌ No user details found for token: ${token}`);
      return new Response('error', 400, 'Invalid Token Found', null);
    }
    log.info(`✅ User details retrieved for token: ${token}`);
    return new Response('success', 200, 'User details retrieved', result);
  } catch (error) {
    log.error(`❌ Failed to retrieve user details: ${error.message}`);
    return new Response(
      'error',
      500,
      `Failed to retrieve user details: ${error.message}`,
      null,
    );
  }
}

function allowedToAccessResourceController(user, requestedResource) {
  try {
    log.info(
      `🔍 Checking access for user: ${user.userName} to resource: ${requestedResource}`,
    );
    for (const role of user.roles) {
      if (
        role.permissions &&
        role.permissions.some((perm) => perm.api === requestedResource)
      ) {
        log.info(
          `✅ Access granted for user: ${user.userName} to resource: ${requestedResource}`,
        );
        return new Response('success', 200, 'Access granted', true);
      }
    }
    log.warn(
      `❌ Access denied for user: ${user.userName} to resource: ${requestedResource}`,
    );
    return new Response('error', 403, 'Access denied', false);
  } catch (error) {
    log.error(`❌ Failed to check resource access: ${error.message}`);
    return new Response(
      'error',
      500,
      `Failed to check resource access: ${error.message}`,
      null,
    );
  }
}

async function getBasicTokenByClientIdController(clientId) {
  try {
    log.info(`🔍 Retrieving client token for clientId: ${clientId}`);
    const clientToken = await getBasicTokenByClientId(clientId);
    if (!clientToken) {
      log.warn(`❌ No client token found for clientId: ${clientId}`);
      return new Response(
        'error',
        401,
        'Authentication Failed, Invalid Client',
        null,
      );
    }
    log.info(`✅ Client token retrieved for clientId: ${clientId}`);
    return new Response('success', 200, 'Client token retrieved', clientToken);
  } catch (error) {
    log.error(`❌ Failed to retrieve client token: ${error.message}`);
    return new Response(
      'error',
      500,
      `Failed to retrieve client token: ${error.message}`,
      null,
    );
  }
}

module.exports = {
  signupController,
  loginController,
  verifyOTPController,
  getUserDetailsByTokenController,
  allowedToAccessResourceController,
  getBasicTokenByClientIdController,
};
