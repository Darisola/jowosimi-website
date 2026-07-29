const store = require('../../lib/store');

exports.handler = async (event) => {
  if (event.httpMethod === 'GET') {
    const articles = await store.getAll('articles');
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(articles) };
  }

  if (event.httpMethod === 'POST') {
    try {
      const body = JSON.parse(event.body || '{}');
      await store.addItem('articles', {
        title: body.title || 'New article',
        excerpt: body.excerpt || 'A new thought leadership post is ready to be published.',
        category: body.category || 'Politics',
        date: body.date || new Date().toISOString().slice(0, 10),
        link: body.link || 'https://x.com/'
      });
      const articles = await store.getAll('articles');
      return { statusCode: 201, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(articles) };
    } catch (error) {
      return { statusCode: 400, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Invalid article payload' }) };
    }
  }

  return { statusCode: 405, body: JSON.stringify({ message: 'Method not allowed' }) };
};
