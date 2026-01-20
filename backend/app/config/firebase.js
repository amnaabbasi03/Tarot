const admin = require('firebase-admin');
const { logger: log } = require('../utils/log/index');
const path = require('path');
const fs = require('fs');

let firebaseApp = null;

function initializeFirebase() {
  if (firebaseApp) {
    return firebaseApp;
  }

  try {
    // Initialize Firebase Admin SDK
    // Priority: Service account file > Environment variables

    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      // Option 1: Using service account JSON file path
      const serviceAccountPath = path.resolve(
        process.env.FIREBASE_SERVICE_ACCOUNT,
      );

      if (fs.existsSync(serviceAccountPath)) {
        log.info('✅ Using service account JSON file from env');
        const serviceAccount = require(serviceAccountPath);
        firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      } else {
        log.error(`❌ Service account file not found: ${serviceAccountPath}`);
        throw new Error(
          `Service account file not found: ${serviceAccountPath}`,
        );
      }
    } else if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_CLIENT_EMAIL
    ) {
      // Option 2: Using individual environment variables
      log.info('✅ Using Firebase environment variables');
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    } else {
      log.error('❌ Firebase credentials not configured in environment');
      throw new Error(
        'Firebase credentials missing. Set FIREBASE_SERVICE_ACCOUNT or FIREBASE_PROJECT_ID/FIREBASE_PRIVATE_KEY/FIREBASE_CLIENT_EMAIL',
      );
    }

    log.info('✅ Firebase Admin SDK initialized successfully');
    return firebaseApp;
  } catch (error) {
    log.error(`❌ Error initializing Firebase Admin SDK: ${error.message}`);
    throw error;
  }
}

function getAuth() {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return admin.auth();
}

function getAdmin() {
  if (!firebaseApp) {
    initializeFirebase();
  }
  return admin;
}

function getFirebaseConfig() {
  return {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID,
  };
}

module.exports = {
  initializeFirebase,
  getAuth,
  admin,
  getFirebaseConfig,
  getAdmin
};
