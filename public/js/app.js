// Pratibha Khoj Client App
const App = {
  getUser() {
    try {
      const data = localStorage.getItem('pk_user');
      return data ? JSON.parse(data) : null;
    } catch(e) {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem('pk_user', JSON.stringify(user));
    this.updateNav();
  },

  logout() {
    localStorage.removeItem('pk_user');
    window.location.href = '/login.html';
  },

  updateNav() {
    const user = this.getUser();
    const navUserContainer = document.getElementById('navUser');
    if (!navUserContainer) return;

    if (user) {
      navUserContainer.innerHTML = `
        <div class="user-badge">
          <span>👤 ${user.name}</span>
          <span class="role-pill">${user.role}</span>
        </div>
        <button class="btn btn-outline btn-sm" onclick="App.logout()" style="color:#fff; border-color:rgba(255,255,255,0.3);">Logout</button>
      `;
    } else {
      navUserContainer.innerHTML = `
        <a href="/login.html" class="btn btn-primary btn-sm">Sign In / Switch Role</a>
      `;
    }
  },

  toast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : (type === 'error' ? '⚠️' : 'ℹ️');
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 4000);
  },

  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  renderBadge(badge) {
    if (!badge || badge === 'Unverified') {
      return `<span class="badge badge-unverified">⏳ Unverified</span>`;
    }
    if (badge === 'Gold') {
      return `<span class="badge badge-gold">🥇 Gold Verified</span>`;
    }
    if (badge === 'Silver') {
      return `<span class="badge badge-silver">🥈 Silver Verified</span>`;
    }
    if (badge === 'Needs review') {
      return `<span class="badge badge-review">🔍 Needs Review</span>`;
    }
    return `<span class="badge">${badge}</span>`;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.updateNav();
});
