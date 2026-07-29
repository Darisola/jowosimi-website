const { auth } = require('../../lib/firebaseAdmin');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ message: 'Method not allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const decoded = await auth.verifyIdToken(body.idToken || '');

    if (decoded.admin !== true) {
      return {
        statusCode: 403,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ok: false, message: 'This account is not authorized as an admin.' })
      };
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `admin_session=${body.idToken}; HttpOnly; Path=/; Max-Age=3600; SameSite=Lax; Secure`
      },
      body: JSON.stringify({ ok: true })
    };
  } catch (error) {
    return {
      statusCode: 401,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, message: 'Invalid or expired sign-in, please try again.' })
    };
  }
};
