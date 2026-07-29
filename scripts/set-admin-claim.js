const path = require('path');
const fs = require('fs');
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const email = process.argv[2];
if (!email) {
  console.error('Usage: npm run grant-admin -- you@example.com');
  process.exit(1);
}

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.join(__dirname, '..', 'admin', 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error(`Service account key not found at ${serviceAccountPath}`);
  process.exit(1);
}

initializeApp({
  credential: cert(require(serviceAccountPath))
});
const auth = getAuth();

auth.getUserByEmail(email)
  .then((user) => auth.setCustomUserClaims(user.uid, { admin: true }))
  .then(() => {
    console.log(`Done. ${email} now has the admin claim.`);
    console.log('They must sign out and sign back in for it to take effect.');
    process.exit(0);
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
