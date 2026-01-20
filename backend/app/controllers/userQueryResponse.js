const { logger: log } = require('../utils/log/index');
const {
  create,
  getById,
  update,
  deleteById,
  getAll,
  getByUserId,
  updateBySessionId,
  updateAllBySessionId,
} = require('../service/userQueryResponse');
const { getById: getThreadById } = require('../service/thread');
const { getById: getUserById, update: updateUser } = require('../service/user');
const Response = require('../utils/res/index');
const { getAdmin } = require('../config/firebase');
const { callTarroAISSE } = require('./tarotAskSSE');

async function createUserQueryResponse(req, res) {
  try {
    log.info('🔍 Creating UserQueryResponse');
    const { question, usersCard, cardDirection, session_id, threadId } =
      req.body;

    // Get user from database if currentUser exists
    let userEntity = null;
    if (req.currentUser && req.currentUser.id) {
      try {
        userEntity = await getUserById(req.currentUser.id);
        if (!userEntity) {
          log.warn(`❌ User not found in database: ${req.currentUser.id}`);
        } else {
          log.info(`✅ User fetched from database: ${userEntity.id}`);
        }
      } catch (error) {
        log.error(`❌ Error fetching user from database: ${error.message}`);
      }
    }

    const data = {
      query: question,
      cardName: usersCard?.name,
      cardMeaningUp: usersCard?.meaning_up,
      cardMeaningDown: usersCard?.meaning_rev,
      cardDirection,
      sessionId: session_id,
      user: userEntity || null,
      cardDescription: usersCard?.description || 'N/A',
    };

    // Add thread if threadId is provided
    if (threadId) {
      const thread = await getThreadById(threadId);
      if (!thread) {
        log.warn(`❌ Thread not found: ${threadId}`);
        return new Response('error', 404, 'Thread not found', null);
      }
      data.thread = { id: threadId };
    }

    const savedResponse = await create(data);
    log.info(`✅ UserQueryResponse created: ${savedResponse.id}`);
    const AIResponse = await callTarroAISSE({
      question,
      usersCard,
      cardDirection,
      session_id,
    });
    log.info(`✅ AIResponse: ${AIResponse}`);
    savedResponse.response = JSON.parse(AIResponse);
    await update(savedResponse.id, savedResponse);
    return new Response(
      'success',
      201,
      'UserQueryResponse created successfully',
      savedResponse,
    );
  } catch (error) {
    log.error(`❌ Error creating UserQueryResponse: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to create UserQueryResponse',
      null,
    );
  }
}

async function createUserQueryResponseSSE(req, res) {
  try {
    log.info('🔍 Creating UserQueryResponse with SSE streaming');
    const { question, usersCard, cardDirection, session_id, threadId } =
      req.body;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    log.info(`📡 SSE headers set successfully for session: ${session_id}`);

    // Send immediate connection event to keep stream alive
    res.write(`: connected\n\n`);
    res.flushHeaders();

    // Handle client disconnection
    let clientDisconnected = false;
    req.on('close', () => {
      log.warn(
        `🔌 Client disconnected from SSE stream (session: ${session_id})`,
      );
      clientDisconnected = true;
    });

    req.on('error', (err) => {
      log.error(`❌ Request error for session ${session_id}: ${err.message}`);
      clientDisconnected = true;
    });

    // Get user from database if currentUser exists
    let userEntity = null;
    if (req.currentUser && req.currentUser.id) {
      try {
        userEntity = await getUserById(req.currentUser.id);
        if (!userEntity) {
          log.warn(`❌ User not found in database: ${req.currentUser.id}`);
        } else {
          log.info(`✅ User fetched from database: ${userEntity.id}`);
        }
      } catch (error) {
        log.error(`❌ Error fetching user from database: ${error.message}`);
      }
    }

    // Create initial DB record
    const data = {
      query: question,
      cardName: usersCard?.name,
      cardMeaningUp: usersCard?.meaning_up,
      cardMeaningDown: usersCard?.meaning_rev,
      cardDirection,
      sessionId: session_id,
      user: userEntity || null,
      cardDescription: usersCard?.description || 'N/A',
    };

    // Add thread if threadId is provided
    if (threadId) {
      const thread = await getThreadById(threadId);
      if (!thread) {
        log.warn(`❌ Thread not found: ${threadId}`);
        if (!res.headersSent) {
          res.write(
            `data: ${JSON.stringify({
              status: 'error',
              message: 'Thread not found',
            })}\n\n`,
          );
          res.end();
        }
        return;
      }
      data.thread = { id: threadId };
    }

    const savedResponse = await create(data);
    log.info(`✅ UserQueryResponse created: ${savedResponse.id}`);

    // Send initial event with the saved response ID
    res.write(
      `data: ${JSON.stringify({
        id: savedResponse.id,
        status: 'started',
      })}\n\n`,
    );

    // Call AI and stream response
    const AIResponse = await callTarroAISSE(
      {
        question,
        usersCard,
        cardDirection,
        session_id,
        completion_webhook_url:
          'http://34.56.230.207:3000/api/webhook/user-query-response',
        completion_webhook_params: { auth: 'Basic 1234567890' },
        error_webhook_url:
          'http://34.56.230.207:3000/api/webhook/user-query-response',
        error_webhook_params: { auth: 'Basic 1234567890' },
      },
      res,
    );

    // Parse and save the complete response (do this regardless of client connection)
    const parsedResponse = JSON.parse(AIResponse);
    savedResponse.response = parsedResponse;

    // Decrement API limit only if valid_question is true
    if (parsedResponse.valid_question === true && userEntity) {
      try {
        userEntity.apiLimit = (userEntity.apiLimit || 0) - 1;
        await updateUser(userEntity.id, userEntity);
        log.info(
          `✅ User API limit updated: ${userEntity.id}, new limit: ${userEntity.apiLimit}`,
        );
      } catch (error) {
        log.error(`❌ Error updating user API limit: ${error.message}`);
      }
    } else if (parsedResponse.valid_question !== true) {
      log.info(`ℹ️ API limit not decremented - valid_question is false`);
    }

    await update(savedResponse.id, savedResponse);

    // save the savedResponse to fireStore database
    const db = getAdmin().firestore();
    const docRef = db
      .collection('userQueryResponses')
      .doc(String(savedResponse.id));
    const plainObject = JSON.parse(JSON.stringify(savedResponse));
    await docRef.set(plainObject);

    log.info(`✅ UserQueryResponse saved to Firestore: ${savedResponse.id}`);

    // Only send response if client is still connected
    if (!clientDisconnected) {
      // Send completion event
      res.write(
        `data: ${JSON.stringify({
          status: 'complete',
          fullResponse: JSON.parse(AIResponse),
        })}\n\n`,
      );
      res.end();

      log.info(
        `✅ SSE stream completed for UserQueryResponse: ${savedResponse.id}`,
      );
    } else {
      log.info(
        `✅ Processing completed but client already disconnected for UserQueryResponse: ${savedResponse.id}`,
      );
      res.end();
      return;
    }
  } catch (error) {
    log.error(`❌ Error in SSE streaming: ${error}`);
    if (!res.headersSent) {
      res.write(
        `data: ${JSON.stringify({
          status: 'error',
          message: 'Failed to create UserQueryResponse',
        })}\n\n`,
      );
      res.end();
    }
  }
}

async function getUserQueryResponse(id) {
  try {
    log.info(`🔍 Fetching UserQueryResponse with ID: ${id}`);
    const response = await getById(id);
    if (!response) {
      log.warn(`❌ UserQueryResponse not found: ${id}`);
      return new Response('error', 404, 'UserQueryResponse not found', null);
    }
    log.info(`✅ UserQueryResponse fetched: ${id}`);
    return new Response(
      'success',
      200,
      'UserQueryResponse fetched successfully',
      response,
    );
  } catch (error) {
    log.error(`❌ Error fetching UserQueryResponse: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to fetch UserQueryResponse',
      null,
    );
  }
}

async function updateUserQueryResponse(id, updates) {
  try {
    log.info(`🔍 Updating UserQueryResponse with ID: ${id}`);
    const updatedResponse = await update(id, updates);
    if (!updatedResponse) {
      log.warn(`❌ UserQueryResponse not found: ${id}`);
      return new Response('error', 404, 'UserQueryResponse not found', null);
    }
    log.info(`✅ UserQueryResponse updated: ${id}`);
    return new Response(
      'success',
      200,
      'UserQueryResponse updated successfully',
      updatedResponse,
    );
  } catch (error) {
    log.error(`❌ Error updating UserQueryResponse: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to update UserQueryResponse',
      null,
    );
  }
}

async function deleteUserQueryResponse(id) {
  try {
    log.info(`🔍 Deleting UserQueryResponse with ID: ${id}`);
    const deleted = await deleteById(id);
    if (!deleted) {
      log.warn(`❌ UserQueryResponse not found: ${id}`);
      return new Response('error', 404, 'UserQueryResponse not found', null);
    }
    log.info(`✅ UserQueryResponse deleted: ${id}`);
    return new Response(
      'success',
      200,
      'UserQueryResponse deleted successfully',
      null,
    );
  } catch (error) {
    log.error(`❌ Error deleting UserQueryResponse: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to delete UserQueryResponse',
      null,
    );
  }
}

async function getAllUserQueryResponses() {
  try {
    log.info('🔍 Fetching all UserQueryResponses');
    const responses = await getAll();
    log.info(`✅ Fetched ${responses.length} UserQueryResponses`);
    return new Response(
      'success',
      200,
      'UserQueryResponses fetched successfully',
      responses,
    );
  } catch (error) {
    log.error(`❌ Error fetching UserQueryResponses: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to fetch UserQueryResponses',
      null,
    );
  }
}

async function getUserQueryResponsesByUserId(userId) {
  try {
    log.info(`🔍 Fetching UserQueryResponses for User ID: ${userId}`);
    const responses = await getByUserId(userId);
    log.info(
      `✅ Fetched ${responses.length} UserQueryResponses for User ID: ${userId}`,
    );
    return new Response(
      'success',
      200,
      'UserQueryResponses fetched successfully',
      responses,
    );
  } catch (error) {
    log.error(`❌ Error fetching UserQueryResponses: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to fetch UserQueryResponses',
      null,
    );
  }
}

async function handleWebhook(req) {
  try {
    log.info('🔔 Webhook received for UserQueryResponse');

    const { session_id, usage, questionCost, params } = req.body;

    log.info(`🔍 Webhook payload: ${JSON.stringify(req.body)}`);

    // Validate basic auth from params
    if (!params || !params.auth) {
      log.warn('❌ Missing auth in webhook params');
      return new Response('error', 401, 'Missing authentication', null);
    }

    const expectedAuth = process.env.WEBHOOK_AUTH || 'Basic 1234567890';
    if (params.auth !== expectedAuth) {
      log.warn('❌ Invalid authentication in webhook');
      return new Response('error', 401, 'Invalid authentication', null);
    }

    // Validate required fields
    if (!session_id) {
      log.warn('❌ Missing session_id in webhook payload');
      return new Response('error', 400, 'Missing session_id', null);
    }

    log.info(`🔍 Processing webhook for session_id: ${session_id}`);
    log.info(
      `🔍 Usage: ${JSON.stringify(usage)}, QuestionCost: ${questionCost}`,
    );

    // Prepare update data - only include fields that are present
    const updateData = {};
    if (usage !== undefined && usage !== null) {
      updateData.usage = usage;
    }
    if (questionCost !== undefined && questionCost !== null) {
      updateData.questionCost = questionCost;
    }

    log.info(`🔍 Update data: ${JSON.stringify(updateData)}`);

    // Find and update all UserQueryResponse records with this session_id
    // (in case there are multiple entries with the same session_id)
    const updatedResponses = await updateAllBySessionId(session_id, updateData);

    if (updatedResponses.length === 0) {
      log.warn(`❌ No UserQueryResponse found for session_id: ${session_id}`);
      return new Response(
        'error',
        404,
        'UserQueryResponse not found for session_id',
        null,
      );
    }

    if (updatedResponses.length > 1) {
      log.warn(
        `⚠️ Multiple UserQueryResponse records found for session_id: ${session_id}. Updated ${updatedResponses.length} records.`,
      );
    }

    const existingResponse = updatedResponses[0]; // Return the first one for backward compatibility

    if (!existingResponse) {
      log.warn(`❌ UserQueryResponse not found for session_id: ${session_id}`);
      return new Response(
        'error',
        404,
        'UserQueryResponse not found for session_id',
        null,
      );
    }

    log.info(
      `✅ UserQueryResponse updated for session_id: ${session_id} with usage: ${JSON.stringify(
        usage,
      )}, questionCost: ${questionCost}`,
    );

    return new Response('success', 200, 'Webhook processed successfully', {
      session_id,
      updated: true,
    });
  } catch (error) {
    log.error(`❌ Error processing webhook: ${error.message}`);
    return new Response('error', 500, 'Failed to process webhook', null);
  }
}

module.exports = {
  createUserQueryResponse,
  createUserQueryResponseSSE,
  getUserQueryResponse,
  updateUserQueryResponse,
  deleteUserQueryResponse,
  getAllUserQueryResponses,
  getUserQueryResponsesByUserId,
  handleWebhook,
};
