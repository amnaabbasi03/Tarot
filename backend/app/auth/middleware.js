const { compareSync } = require('bcrypt');
const { setCurrentUser, logger } = require('../utils/log/index');
const { logger: log } = require('../utils/log/index');
const Response = require('../utils/res/index');
const jwt = require('jsonwebtoken');
const {
  getBasicTokenByClientIdController,
  allowedToAccessResourceController,
} = require('../controllers/auth');
const { UserRepository } = require('../repositories/index');

const userRepo = new UserRepository();

const authorizer = async (req, res, next) => {
  try {
    const authToken = req.headers.Authorization || req.headers.authorization;
    log.info(`🔍 Request URL: ${req.originalUrl || req.url}`);
    if (!authToken) {
      log.warn('❌ Authentication Token Not Found');
      const response = new Response(
        'error',
        401,
        'Authentication Token Not Found',
        null,
      );
      return res.status(response.statusCode).json(response.toJSON());
    }
    const token = authToken.split(' ');
    if (token[0].trim() === 'Basic') {
      log.info('🔑 Handling Basic authentication');
      return await handleAuthRoutes({ token: token[1].trim(), req, res, next });
    } else if (token[0] === 'Bearer') {
      log.info('🔑 Handling Bearer authentication');
      return await handleBearer({ token: token[1].trim(), req, res, next });
    } else {
      log.warn('❌ Unauthorized: Invalid token type');
      return Response('error', 401, 'Unauthorized', null);
    }
  } catch (error) {
    log.error(`❌ Authentication error: ${error.message}`);
    return res.status(401).json({ error: error.message });
  }
};

const handleAuthRoutes = async ({ token, req, res, next }) => {
  try {
    const decodedToken = Buffer.from(token, 'base64').toString();
    const [clientId, clientSecret] = decodedToken.split(':');
    if (!clientId || !clientSecret) {
      log.warn('❌ Invalid Basic token format');
      const response = new Response('error', 401, 'Unauthorized', null);
      return res.status(response.statusCode).json(response.toJSON());
    }
    const clientResponse = await getBasicTokenByClientIdController(clientId);
    if (clientResponse.status === 'error') {
      log.warn(`❌ Client not found or error for clientId: ${clientId}`);
      const response = new Response('error', 401, 'Unauthorized', null);
      return res.status(response.statusCode).json(response.toJSON());
    }
    const client = clientResponse.data;
    log.info(`🔍 Client found: ${clientId}`);
    const passwordIsValid = compareSync(clientSecret, client.token);
    log.info(`🔍 Password validation result: ${passwordIsValid}`);
    if (!passwordIsValid) {
      log.warn('❌ Invalid client secret');
      const response = new Response(
        'error',
        401,
        'Authentication Failed, Invalid Token',
        null,
      );
      return res.status(response.statusCode).json(response.toJSON());
    }
    log.info('✅ Basic authentication successful');
    next();
  } catch (err) {
    log.error(`❌ Basic auth exception: ${err.message}`);
    return res.status(401).json({ error: err.message });
  }
};

const handleBearer = async ({ token, req, res, next }) => {
  try {
    // Verify JWT token
    let decodedToken;
    try {
      decodedToken = jwt.verify(
        token,
        process.env.JWT_SECRET || 'your-secret-key',
      );
      log.info(`✅ JWT token verified for user: ${decodedToken.userId}`);
    } catch (jwtError) {
      log.error(`❌ JWT token verification failed: ${jwtError.message}`);
      const response = new Response(
        'error',
        401,
        'Invalid or expired token',
        null,
      );
      return res.status(response.statusCode).json(response.toJSON());
    }

    const tokenType = decodedToken.type || 'jwt';
    const permissions = decodedToken.permissions || [];

    log.info(`🔍 Token type: ${tokenType}`);
    log.info(`🔍 Permissions: ${permissions}`);

    // Get user from database using userId from JWT
    const user = await userRepo.findUserWithRoles(decodedToken.userId);

    if (!user) {
      log.warn(`❌ User not found for userId: ${decodedToken.userId}`);
      const response = new Response('error', 401, 'User not found', null);
      return res.status(response.statusCode).json(response.toJSON());
    }

    // Check if user is active
    if (!user || !user.enable || user.deleted) {
      log.warn(`❌ User account is disabled or deleted`);
      const response = new Response(
        'error',
        401,
        'User account is not active',
        null,
      );
      return res.status(response.statusCode).json(response.toJSON());
    }

    const requestedResource = `${req.method}:/${
      req.originalUrl.split('api/')[1].split('?')[0]
    }`;
    log.info(`🔍 Checking access for resource: ${requestedResource}`);

    // Check permissions based on token type
    if (tokenType === 'otp_verification') {
      // For OTP verification tokens, only check JWT permissions
      if (!permissions.includes(requestedResource)) {
        log.warn(
          `❌ Access denied for OTP token to resource: ${requestedResource}`,
        );
        const response = new Response(
          'error',
          403,
          'Not authorized to access this resource',
          null,
        );
        return res.status(response.statusCode).json(response.toJSON());
      }
    } else {
      // For full_access tokens, check role-based permissions
      logger.info('user authenticated');
      const isAdmin =
        user.roles && user.roles.some((role) => role.name === 'root');
      if (!isAdmin) {
        // Collect all permissions from user's roles
        const userPermissions = [];
        if (user.roles) {
          for (const role of user.roles) {
            if (role.permissions) {
              for (const permission of role.permissions) {
                if (permission.enable && !permission.deleted) {
                  userPermissions.push(permission.api);
                }
              }
            }
          }
        }

        // For full_access JWT tokens, also check token permissions
        if (tokenType === 'full_access' && permissions.length > 0) {
          userPermissions.push(...permissions);
        }

        // Check if user has permission for requested resource
        if (!userPermissions.includes(requestedResource)) {
          log.warn(
            `❌ Access denied for user: ${user.userName} to resource: ${requestedResource}`,
          );
          const response = new Response(
            'error',
            403,
            'Not authorized to access this resource',
            null,
          );
          return res.status(response.statusCode).json(response.toJSON());
        }
      }
    }

    log.info(
      `✅ Access granted for user: ${user.userName} to resource: ${requestedResource}`,
    );

    // Prepare user object for request
    const userForRequest = {
      id: user.id,
      email: user.email,
      userName: user.userName,
      roles: user.roles,
      firebaseUid: user.firebaseUid,
    };

    req.currentUser = userForRequest;
    setCurrentUser(user.userName);
    next();
  } catch (error) {
    log.error(`❌ Bearer auth error: ${error.message}`);
    return res.status(401).json({ error: error.message });
  }
};

module.exports = {
  authorizer,
};
