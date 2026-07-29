const { auth } = require('../../lib/firebaseAdmin');
const { isAdminRequest } = require('../../lib/auth');
const store = require('../../lib/store');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ message: 'Method not allowed' }) };
  }

  const authorized = await isAdminRequest(event.headers.cookie, auth);
  if (!authorized) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, message: 'Unauthorized' })
    };
  }

  const [articles, bookings, preorders, contacts] = await Promise.all([
    store.getAll('articles'),
    store.getAll('bookings'),
    store.getAll('preorders'),
    store.getAll('contacts')
  ]);

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ articles, bookings, preorders, contacts })
  };
};
