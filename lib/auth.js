function parseCookies(cookieHeader) {
  return (cookieHeader || '').split(';').reduce((acc, item) => {
    const [name, ...rest] = item.trim().split('=');
    if (name) acc[name] = rest.join('=');
    return acc;
  }, {});
}

async function isAdminRequest(cookieHeader, auth) {
  const cookies = parseCookies(cookieHeader);
  const token = cookies.admin_session;
  if (!token) return false;

  try {
    const decoded = await auth.verifyIdToken(token);
    return decoded.admin === true;
  } catch (error) {
    return false;
  }
}

module.exports = { parseCookies, isAdminRequest };
