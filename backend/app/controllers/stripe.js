const { logger: log } = require('../utils/log/index');
const {
  createSession,
  createSetupIntent,
  getSavedCards,
  chargeCustomer,
} = require('../service/stripe');
const {
  createPayment,
  updateByCheckoutSessionId,
} = require('../service/payment');
const { getById, update: updateUser } = require('../service/user');
const Response = require('../utils/res/index');

async function createStripeSession(data, userId) {
  try {
    const { amount, currency, description } = data;

    // Validate amount
    if (!amount || amount <= 0) {
      log.warn('❌ Invalid amount provided');
      return new Response('error', 400, 'Amount must be greater than 0', null);
    }

    // Validate userId
    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    log.info(
      `🔍 Creating stripe session for amount: ${amount} ${currency || 'USD'}`,
    );
    const session = await createSession(amount, currency, description);
    log.info(`✅ Stripe session created: ${session.id}`);

    // Create payment record
    try {
      const payment = await createPayment({
        userId: userId,
        checkoutSessionId: session.id,
        amount: amount,
        currency: currency || 'usd',
        status: 'pending',
        description: description || 'Payment',
        metadata: {
          sessionUrl: session.url,
          createdBy: 'stripe_checkout',
        },
      });
      log.info(`💾 Payment record created: ${payment.id}`);
    } catch (paymentError) {
      log.error(`❌ Failed to create payment record: ${paymentError.message}`);
      // Continue even if payment record creation fails
    }

    return new Response('success', 200, 'Stripe session created successfully', {
      sessionId: session.id,
      url: session.url,
      amount: amount,
      currency: currency || 'usd',
    });
  } catch (error) {
    log.error(`❌ Error creating stripe session: ${error.message}`);
    return new Response('error', 500, 'Failed to create stripe session', null);
  }
}

async function stripeCallback(req) {
  try {
    log.info('🔔 Stripe callback received');

    // Extract session data from webhook payload
    // Stripe sends: { data: { object: {...} } } for webhooks
    // Or direct object for redirects
    const sessionData = req.body.data?.object || req.body.object || req.body;
    const sessionId = sessionData.id;

    log.info('📋 Session Details:', {
      id: sessionId,
      status: sessionData.status,
      payment_status: sessionData.payment_status,
      amount_total: sessionData.amount_total / 100,
      currency: sessionData.currency,
      customer_email:
        sessionData.customer_details?.email || sessionData.customer_email,
    });

    if (!sessionId) {
      log.warn('⚠️ No session ID found in callback');
      return new Response('success', 200, 'Callback received (no session ID)', {
        received: true,
      });
    }

    // Update payment record
    try {
      const updateData = {
        status: sessionData.payment_status === 'paid' ? 'success' : 'failed',
        paymentStatus: sessionData.payment_status,
        paymentIntentId: sessionData.payment_intent,
        customerEmail:
          sessionData.customer_details?.email || sessionData.customer_email,
        customerName: sessionData.customer_details?.name || null,
        processed: true,
        metadata: {
          stripeStatus: sessionData.status,
          amountTotal: sessionData.amount_total / 100,
          currency: sessionData.currency,
          paymentMethodTypes: sessionData.payment_method_types,
          callbackTimestamp: new Date().toISOString(),
        },
      };

      const updatedPayment = await updateByCheckoutSessionId(
        sessionId,
        updateData,
      );
      if (updatedPayment.status === 'success') {
        // Update user subscription
        const user = await getById(updatedPayment.userId);
        if (user) {
          user.status = 'active';
          user.apiLimit = (sessionData.amount_total / 100) * 3;
          await updateUser(user.id, user);
        }
      }

      if (updatedPayment) {
        log.info(
          `✅ Payment record updated: ${updatedPayment.id} - Status: ${updatedPayment.status}`,
        );
      } else {
        log.warn(`⚠️ Payment record not found for session: ${sessionId}`);
      }
    } catch (updateError) {
      log.error(`❌ Failed to update payment record: ${updateError.message}`);
    }

    return new Response('success', 200, 'Stripe callback processed', {
      received: true,
      sessionId: sessionId,
      status: sessionData.payment_status === 'paid' ? 'success' : 'failed',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    log.error(`❌ Error processing stripe callback: ${error.message}`);
    return new Response(
      'error',
      500,
      'Failed to process stripe callback',
      null,
    );
  }
}

async function createStripeSetupIntent(userId) {
  try {
    // Validate userId
    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    // Get user with stripe customer ID
    const user = await getById(userId);
    if (!user) {
      log.warn('❌ User not found');
      return new Response('error', 404, 'User not found', null);
    }

    if (!user.stripeCustomerId) {
      log.warn('❌ User does not have a Stripe customer ID');
      return new Response(
        'error',
        400,
        'User does not have a Stripe customer ID',
        null,
      );
    }

    log.info(`🔍 Creating setup intent for customer: ${user.stripeCustomerId}`);
    const setupIntent = await createSetupIntent(user.stripeCustomerId);
    log.info(`✅ Setup intent created: ${setupIntent.id}`);

    return new Response('success', 200, 'Setup intent created successfully', {
      clientSecret: setupIntent.client_secret,
      setupIntentId: setupIntent.id,
    });
  } catch (error) {
    log.error(`❌ Error creating setup intent: ${error.message}`);
    return new Response('error', 500, 'Failed to create setup intent', null);
  }
}

async function getUserSavedCards(userId) {
  try {
    // Validate userId
    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    // Get user with stripe customer ID
    const user = await getById(userId);
    if (!user) {
      log.warn('❌ User not found');
      return new Response('error', 404, 'User not found', null);
    }

    if (!user.stripeCustomerId) {
      log.warn('❌ User does not have a Stripe customer ID');
      return new Response(
        'error',
        400,
        'User does not have a Stripe customer ID',
        null,
      );
    }

    log.info(`🔍 Fetching saved cards for customer: ${user.stripeCustomerId}`);
    const cards = await getSavedCards(user.stripeCustomerId);
    log.info(`✅ Retrieved ${cards.length} saved card(s)`);

    return new Response('success', 200, 'Saved cards retrieved successfully', {
      cards,
    });
  } catch (error) {
    log.error(`❌ Error fetching saved cards: ${error.message}`);
    return new Response('error', 500, 'Failed to fetch saved cards', null);
  }
}

async function chargeUserCard(data, userId) {
  try {
    const { paymentMethodId, amount, currency, description } = data;

    // Validate required fields
    if (!userId) {
      log.warn('❌ User ID is required');
      return new Response('error', 400, 'User ID is required', null);
    }

    if (!paymentMethodId) {
      log.warn('❌ Payment method ID is required');
      return new Response('error', 400, 'Payment method ID is required', null);
    }

    if (!amount || amount <= 0) {
      log.warn('❌ Invalid amount provided');
      return new Response('error', 400, 'Amount must be greater than 0', null);
    }

    // Get user with stripe customer ID
    const user = await getById(userId);
    if (!user) {
      log.warn('❌ User not found');
      return new Response('error', 404, 'User not found', null);
    }

    if (!user.stripeCustomerId) {
      log.warn('❌ User does not have a Stripe customer ID');
      return new Response(
        'error',
        400,
        'User does not have a Stripe customer ID',
        null,
      );
    }

    log.info(
      `🔍 Charging customer ${user.stripeCustomerId} amount: ${amount} ${
        currency || 'USD'
      }`,
    );
    const paymentIntent = await chargeCustomer(
      user.stripeCustomerId,
      paymentMethodId,
      amount,
      currency || 'usd',
    );
    log.info(`✅ Payment intent created: ${paymentIntent.id}`);

    // Create payment record
    try {
      const payment = await createPayment({
        userId: userId,
        checkoutSessionId: null,
        amount: amount,
        currency: currency || 'usd',
        status: paymentIntent.status === 'succeeded' ? 'success' : 'pending',
        description: description || 'Card charge',
        paymentIntentId: paymentIntent.id,
        metadata: {
          paymentMethodId: paymentMethodId,
          createdBy: 'card_charge',
        },
      });
      log.info(`💾 Payment record created: ${payment.id}`);
    } catch (paymentError) {
      log.error(`❌ Failed to create payment record: ${paymentError.message}`);
      // Continue even if payment record creation fails
    }

    if (paymentIntent.status === 'succeeded') {
      // Update user API limit
      try {
        user.status = 'active';
        user.apiLimit = (user.apiLimit || 0) + amount * 3;
        await updateUser(user.id, user);
        log.info(`✅ Updated user API limit to: ${user.apiLimit}`);
      } catch (updateError) {
        log.error(`❌ Failed to update user: ${updateError.message}`);
      }

      return new Response('success', 200, 'Payment successful', {
        success: true,
        paymentIntent: {
          id: paymentIntent.id,
          amount: paymentIntent.amount / 100,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
        },
      });
    } else {
      return new Response('error', 400, 'Payment failed or requires action', {
        success: false,
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
        },
      });
    }
  } catch (error) {
    log.error(`❌ Error charging card: ${error.message}`);
    return new Response('error', 500, 'Failed to charge card', null);
  }
}

module.exports = {
  createStripeSession,
  stripeCallback,
  createStripeSetupIntent,
  getUserSavedCards,
  chargeUserCard,
};
