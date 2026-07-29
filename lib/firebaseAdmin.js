const fs = require('fs');
const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');

const DATABASE_URL = process.env.FIREBASE_DATABASE_URL
  || 'https://new-website-4c9e4-default-rtdb.europe-west1.firebasedatabase.app';

function loadServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }

  const localPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
    || path.join(__dirname, '..', 'admin', 'serviceAccountKey.json');

  if (fs.existsSync(localPath)) {
    return require(localPath);
  }

  throw new Error(
    'No Firebase service account found. Set FIREBASE_SERVICE_ACCOUNT_JSON (deployed) ' +
    'or place admin/serviceAccountKey.json (local dev).'
  );
}

if (!getApps().length) {
  initializeApp({
    credential: cert(loadServiceAccount()),
    databaseURL: DATABASE_URL
  });
}

module.exports = {
  auth: getAuth(),
  db: getDatabase()
};
