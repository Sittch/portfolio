'use strict';

// Tab navigation (with #hash support so tabs are linkable)
const navLinks = document.querySelectorAll('[data-nav-link]');
const pages = document.querySelectorAll('[data-page]');

function show(name) {
  if (name === 'writing') name = 'editing';   // the tab's old name, so old links still work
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

// Follow hash changes too (back/forward, or links like #projects on the same page).
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
