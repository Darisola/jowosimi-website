const { auth } = require('../../lib/firebaseAdmin');
const { isAdminRequest } = require('../../lib/auth');
const store = require('../../lib/store');

exports.handler = async (event) => {
  const authorized = await isAdminRequest(event.headers.cookie, auth);
  if (!authorized) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, message: 'Unauthorized' })
    };
  }

  // Rewritten path looks like /.netlify/functions/admin-item/<collection>/<id>
  const parts = event.path.split('/').filter(Boolean);
  const markerIndex = parts.indexOf('admin-item');
  const collection = parts[markerIndex + 1];
  const itemId = parts[markerIndex + 2];

  if (!store.isValidCollection(collection) || !itemId) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Collection not found' })
    };
  }

  if (event.httpMethod === 'PUT') {
    try {
      const body = JSON.parse(event.body || '{}');
      const updated = await store.updateItem(collection, itemId, body);
      if (!updated) {
        return { statusCode: 404, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Item not found' }) };
      }
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated) };
    } catch (error) {
      return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Invalid update payload' }) };
    }
  }

  if (event.httpMethod === 'DELETE') {
    try {
      const removed = await store.deleteItem(collection, itemId);
      if (!removed) {
        return { statusCode: 404, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Item not found' }) };
      }
      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Item deleted successfully' }) };
    } catch (error) {
      return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Unable to delete item' }) };
    }
  }

  return { statusCode: 405, body: JSON.stringify({ message: 'Method not allowed' }) };
};
