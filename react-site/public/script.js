const summaryCards = document.getElementById('summaryCards');
const dashboardTableBody = document.getElementById('dashboardTableBody');
const articleForm = document.getElementById('articleForm');
const articleStatus = document.getElementById('articleStatus');

async function loadDashboard() {
  try {
    const response = await fetch('/api/admin/dashboard');
    if (response.status === 401) {
      window.location.href = '/login.html';
      return;
    }
    if (!response.ok) throw new Error('Unable to load dashboard');
    const data = await response.json();

    const counts = [
      { label: 'Articles', value: (data.articles || []).length },
      { label: 'Bookings', value: (data.bookings || []).length },
      { label: 'Pre-orders', value: (data.preorders || []).length },
      { label: 'Contacts', value: (data.contacts || []).length }
    ];

    summaryCards.innerHTML = counts.map((item) => `
      <div class="card summary-card">
        <h3>${item.label}</h3>
        <p class="value">${item.value}</p>
      </div>
    `).join('');

    const rows = [
      ...(data.bookings || []),
      ...(data.preorders || []),
      ...(data.contacts || [])
    ]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 8);

    dashboardTableBody.innerHTML = rows.length
      ? rows.map((item) => {
          const type = item.serviceRequired ? 'Booking' : item.quantity ? 'Pre-order' : 'Contact';
          const name = item.name || item.fullName || item.email || 'Submission';
          const email = item.email || '-';
          const notes = item.message || item.organization || item.serviceRequired || item.quantity || '-';
          return `<tr><td>${name}</td><td>${email}</td><td>${type}</td><td>${notes}</td></tr>`;
        }).join('')
      : '<tr><td colspan="4">No recent requests yet.</td></tr>';
  } catch (error) {
    summaryCards.innerHTML = '<div class="card"><p>Could not load dashboard data.</p></div>';
    dashboardTableBody.innerHTML = '<tr><td colspan="4">Unable to load requests.</td></tr>';
    console.error(error);
  }
}

if (articleForm) {
  articleForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(articleForm).entries());
    articleStatus.textContent = 'Publishing…';

    try {
      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Unable to publish article');
      articleForm.reset();
      articleStatus.textContent = 'Article published successfully.';
      await loadDashboard();
    } catch (error) {
      articleStatus.textContent = error.message;
    }
  });
}

loadDashboard();
