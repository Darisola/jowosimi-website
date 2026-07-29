const http = require('http');
const fs = require('fs');
const path = require('path');
const { auth } = require('./lib/firebaseAdmin');
const store = require('./lib/store');
const { isAdminRequest } = require('./lib/auth');

const rootDir = __dirname;
const publicDir = path.join(rootDir, 'react-site', 'public');
const port = process.env.PORT || 3000;

function checkAuthentication(req) {
  return isAdminRequest(req.headers.cookie, auth);
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const publicFiles = new Set(['home.html', 'admin.html', 'login.html', 'style.css', 'script.js']);

function serveStatic(req, res, { isAuthenticated = false } = {}) {
  let requestPath = req.url.split('?')[0];
  if (requestPath === '/') requestPath = '/home.html';
  if (requestPath === '/admin') requestPath = '/admin.html';

  const normalizedRequestPath = path.normalize(requestPath.replace(/^[/\\]+/, '')).replace(/\\/g, '/');

  if (!publicFiles.has(normalizedRequestPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const filePath = path.join(publicDir, normalizedRequestPath);

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mimeType });
    fs.createReadStream(filePath).pipe(res);
  });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const isAuthenticated = await checkAuthentication(req);

  if (req.method === 'POST' && url.pathname === '/api/login') {
    try {
      const body = await parseBody(req);
      const decoded = await auth.verifyIdToken(body.idToken || '');

      if (decoded.admin !== true) {
        sendJson(res, 403, { ok: false, message: 'This account is not authorized as an admin.' });
        return;
      }

      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': `admin_session=${body.idToken}; HttpOnly; Path=/; Max-Age=3600; SameSite=Lax`
      });
      res.end(JSON.stringify({ ok: true }));
    } catch (error) {
      sendJson(res, 401, { ok: false, message: 'Invalid or expired sign-in, please try again.' });
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/articles') {
    sendJson(res, 200, await store.getAll('articles'));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/articles') {
    try {
      const body = await parseBody(req);
      await store.addItem('articles', {
        title: body.title || 'New article',
        excerpt: body.excerpt || 'A new thought leadership post is ready to be published.',
        category: body.category || 'Politics',
        date: body.date || new Date().toISOString().slice(0, 10),
        link: body.link || 'https://x.com/'
      });
      sendJson(res, 201, await store.getAll('articles'));
    } catch (error) {
      sendJson(res, 400, { message: 'Invalid article payload' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/bookings') {
    try {
      const body = await parseBody(req);
      await store.addItem('bookings', { ...body, createdAt: new Date().toISOString() });
      sendJson(res, 201, { message: 'Booking stored successfully' });
    } catch (error) {
      sendJson(res, 400, { message: 'Invalid booking payload' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/preorders') {
    try {
      const body = await parseBody(req);
      await store.addItem('preorders', { ...body, createdAt: new Date().toISOString() });
      sendJson(res, 201, { message: 'Pre-order stored successfully' });
    } catch (error) {
      sendJson(res, 400, { message: 'Invalid pre-order payload' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/contacts') {
    try {
      const body = await parseBody(req);
      await store.addItem('contacts', { ...body, createdAt: new Date().toISOString() });
      sendJson(res, 201, { message: 'Contact stored successfully' });
    } catch (error) {
      sendJson(res, 400, { message: 'Invalid contact payload' });
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/admin/dashboard') {
    if (!isAuthenticated) {
      sendJson(res, 401, { ok: false, message: 'Unauthorized' });
      return;
    }
    sendJson(res, 200, {
      articles: await store.getAll('articles'),
      bookings: await store.getAll('bookings'),
      preorders: await store.getAll('preorders'),
      contacts: await store.getAll('contacts')
    });
    return;
  }

  if (req.method === 'PUT' && url.pathname.startsWith('/api/admin/')) {
    if (!isAuthenticated) {
      sendJson(res, 401, { ok: false, message: 'Unauthorized' });
      return;
    }
    try {
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length !== 4) {
        sendJson(res, 400, { message: 'Invalid admin update route' });
        return;
      }

      const collection = parts[2];
      const itemId = parts[3];

      if (!store.isValidCollection(collection) || !itemId) {
        sendJson(res, 404, { message: 'Collection not found' });
        return;
      }

      const body = await parseBody(req);
      const updated = await store.updateItem(collection, itemId, body);
      if (!updated) {
        sendJson(res, 404, { message: 'Item not found' });
        return;
      }

      sendJson(res, 200, updated);
    } catch (error) {
      sendJson(res, 400, { message: 'Invalid update payload' });
    }
    return;
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/admin/')) {
    if (!isAuthenticated) {
      sendJson(res, 401, { ok: false, message: 'Unauthorized' });
      return;
    }
    try {
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length !== 4) {
        sendJson(res, 400, { message: 'Invalid admin delete route' });
        return;
      }

      const collection = parts[2];
      const itemId = parts[3];

      if (!store.isValidCollection(collection) || !itemId) {
        sendJson(res, 404, { message: 'Collection not found' });
        return;
      }

      const removed = await store.deleteItem(collection, itemId);
      if (!removed) {
        sendJson(res, 404, { message: 'Item not found' });
        return;
      }

      sendJson(res, 200, { message: 'Item deleted successfully' });
    } catch (error) {
      sendJson(res, 400, { message: 'Unable to delete item' });
    }
    return;
  }

  serveStatic(req, res, { isAuthenticated });
});

server.listen(port, () => {
  console.log(`Website server running at http://localhost:${port}`);
});
