// ===========================
//  FLYAWAY - ADMIN.JS
//  Admin Panel JavaScript
//  Diploma 4th Sem Project
// ===========================

// --- TOGGLE SIDEBAR (mobile) ---
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
  const sidebar   = document.getElementById('sidebar');
  const toggle    = document.querySelector('.menu-toggle');
  if (sidebar && sidebar.classList.contains('open')) {
    if (!sidebar.contains(e.target) && e.target !== toggle) {
      sidebar.classList.remove('open');
    }
  }
});

// --- SEARCH TABLE ROWS ---
function searchTable(inputId, tableId) {
  const input  = document.getElementById(inputId).value.toLowerCase();
  const table  = document.getElementById(tableId);
  const rows   = table.querySelectorAll('tbody tr');

  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(input) ? '' : 'none';
  });
}

// --- SHOW TOAST NOTIFICATION ---
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${type}-toast`;
  toast.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i> ${message}`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}
