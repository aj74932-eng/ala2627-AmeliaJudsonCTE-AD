const body = document.body;
const themeToggle = document.querySelector('#theme-toggle');
const timeDisplay = document.querySelector('#live-time');
const cursorGlow = document.querySelector('.cursor-glow');
const filterButtons = document.querySelectorAll('.filter-button');
const projects = document.querySelectorAll('.project-item');
const savedTheme = localStorage.getItem('amelia-theme');
if (savedTheme === 'light') body.classList.add('light');
function updateThemeButton() { const lightMode = body.classList.contains('light'); themeToggle.textContent = lightMode ? '☼' : '◐'; themeToggle.setAttribute('aria-label', lightMode ? 'Switch to dark mode' : 'Switch to light mode'); }
themeToggle.addEventListener('click', () => { body.classList.toggle('light'); localStorage.setItem('amelia-theme', body.classList.contains('light') ? 'light' : 'dark'); updateThemeButton(); });
function updateClock() { timeDisplay.textContent = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date()); }
filterButtons.forEach((button) => { button.addEventListener('click', () => { filterButtons.forEach((item) => item.classList.remove('active')); button.classList.add('active'); const filter = button.dataset.filter; projects.forEach((project) => project.classList.toggle('hidden', filter !== 'all' && project.dataset.type !== filter)); }); });
window.addEventListener('pointermove', (event) => { cursorGlow.style.left = `${event.clientX}px`; cursorGlow.style.top = `${event.clientY}px`; });
updateThemeButton(); updateClock(); setInterval(updateClock, 1000);
