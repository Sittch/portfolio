'use strict';

// Contact panel toggle
const sidebar = document.querySelector('[data-sidebar]');
const sidebarBtn = document.querySelector('[data-sidebar-btn]');
sidebarBtn.addEventListener('click', () => {
  const open = sidebar.classList.toggle('active');
  sidebarBtn.setAttribute('aria-expanded', String(open));
});

// Tab navigation (with #hash support so tabs are linkable)
const navLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');

function show(name) {
  if (![...pages].some(p => p.dataset.page === name)) name = 'about';
  pages.forEach(p => p.classList.toggle('active', p.dataset.page === name));
  navLinks.forEach(l => l.classList.toggle('active', l.dataset.navLink === name));
}

navLinks.forEach(link => link.addEventListener('click', () => {
  history.replaceState(null, '', '#' + link.dataset.navLink);
  show(link.dataset.navLink);
  window.scrollTo(0, 0);
}));

show(location.hash.slice(1));

// Build the email link at runtime so the plain address isn't in the HTML source.
document.querySelectorAll('[data-email]').forEach(a => {
  const addr = a.dataset.email.replace('|', '@');
  a.href = 'mailto:' + addr;
  a.textContent = addr;
});

// Follow hash changes too (back/forward, or links like #projects on the same page).
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
