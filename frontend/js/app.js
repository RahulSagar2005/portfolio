/**
 * App entrypoint. Wires up:
 *   - Particle background
 *   - Typewriter
 *   - Mobile nav toggle
 *   - Smooth scroll + active-nav highlight
 *   - Reveal-on-scroll
 *   - Skills render
 *   - Terminal bio typewriter
 *   - Projects render + filter
 *   - Contact form (imports contact.js side effects)
 */
import { Typewriter } from './typewriter.js';
import { initParticles } from './particles.js';
import './contact.js';

/* ---------- Hero ---------- */
const ROLES = [
  'AI/ML Developer',
  'Java Backend Engineer',
  'LangGraph Agent Builder',
  'GenAI & RAG Engineer',
  'NLP Pipeline Builder',
  'Recommender System Engineer',
];
new Typewriter(document.getElementById('typewriter'), ROLES, {
  typeSpeed: 75,
  deleteSpeed: 35,
  pauseTime: 1700,
}).start();

initParticles(document.getElementById('particles'));

/* ---------- Mobile nav ---------- */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
navToggle?.addEventListener('click', () => {
  const open = navMenu.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
});
navMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navMenu.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
}));

/* ---------- Nav scroll state + active link ---------- */
const navWrap = document.querySelector('.nav-wrap');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const sections = navLinks
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

const onScroll = () => {
  navWrap.classList.toggle('is-scrolled', window.scrollY > 12);

  const y = window.scrollY + 120;
  let activeIdx = 0;
  sections.forEach((sec, i) => {
    if (sec.offsetTop <= y) activeIdx = i;
  });
  navLinks.forEach((link, i) => {
    link.classList.toggle('is-active', i === activeIdx);
  });
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      revealObserver.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Terminal bio (About) ---------- */
const TERMINAL_LINES = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: 'rahul.sagar — btech 3rd year (iot) @ IIITN' },
  { kind: 'cmd', text: 'cat focus.txt' },
  { kind: 'out', text: 'AI/ML · LangGraph agents · RAG · NLP · Java backend' },
  { kind: 'cmd', text: 'cgpa --current' },
  { kind: 'out', text: '8.44 / 10.0 (4rd year running)' },
  { kind: 'cmd', text: 'echo $STATUS' },
  { kind: 'out', text: 'open_to_internships: true — 2026 batch' },
  { kind: 'cmd', text: 'ls projects/' },
  { kind: 'out', text: 'voicerag  chatbot  whatsapp-analyser  recommenders  weather' },
];

function renderTerminal() {
  const el = document.getElementById('terminalBody');
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = TERMINAL_LINES.map(line => {
    if (line.kind === 'cmd') {
      return `<span class="t-prompt">$</span><span class="t-cmd">${escapeHtml(line.text)}</span>`;
    }
    return `<div class="t-out">${escapeHtml(line.text)}</div>`;
  }).join('\n');
  el.innerHTML = html;
  if (!reduce) el.classList.add('is-typed'); // future: per-line typing
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[c]));
}
renderTerminal();

/* ---------- Skills ---------- */
async function loadSkills() {
  const grid = document.getElementById('skillsGrid');
  if (!grid) return;
  try {
    const res = await fetch('/api/skills');
    const data = await res.json();
    grid.innerHTML = data.map(cat => `
      <article class="skill-card">
        <h3 class="skill-card-title">// ${escapeHtml(cat.category)}</h3>
        <ul class="skill-list">
          ${cat.skills.map(sk => `
            <li class="skill-row">
              <span class="skill-name">
                <span class="skill-icon" aria-hidden="true">${escapeHtml(sk.icon || '')}</span>
                ${escapeHtml(sk.name)}
              </span>
              <span class="skill-pct" aria-label="level">${sk.level}</span>
              <div class="skill-bar" aria-hidden="true">
                <div class="skill-bar-fill" style="--level:${sk.level}%"></div>
              </div>
            </li>
          `).join('')}
        </ul>
      </article>
    `).join('');

    // Animate bars when their card scrolls into view.
    const barObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          barObserver.unobserve(e.target);
        }
      }
    }, { threshold: 0.2 });
    grid.querySelectorAll('.skill-card').forEach(c => barObserver.observe(c));
  } catch (err) {
    grid.innerHTML = `<p class="section-sub">Could not load skills: ${escapeHtml(err.message)}</p>`;
  }
}
loadSkills();

/* ---------- Projects ---------- */
let ALL_PROJECTS = [];

function projectCard(p) {
  const tags = p.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
  const highlights = p.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('');
  const ghDisabled = !p.github;
  const demoDisabled = !p.demo;
  const status = p.status || 'shipped';
  const statusLabel = status === 'in-progress' ? 'In Progress' : 'Shipped';
  return `
    <article class="project-card reveal" data-cat="${escapeHtml(p.category)}">
      <div class="project-meta">
        <span>// ${escapeHtml(p.category)}</span>
        <span class="project-id">${escapeHtml(p.id)}</span>
      </div>
      <h3 class="project-title">${escapeHtml(p.title)}</h3>
      <p class="project-desc">${escapeHtml(p.description)}</p>
      <div class="tag-row">${tags}</div>
      <div class="project-status-row">
        <span class="project-status" data-status="${status}">${statusLabel}</span>
      </div>

      <button class="highlights-toggle" aria-expanded="false" aria-controls="hl-${escapeHtml(p.id)}">
        <span class="chev" aria-hidden="true">▸</span>
        <span>Technical highlights</span>
      </button>
      <ul class="highlights" id="hl-${escapeHtml(p.id)}">${highlights}</ul>

      <div class="project-links">
        <a class="link-btn" href="${p.github ?? '#'}" target="_blank" rel="noopener" aria-disabled="${ghDisabled}">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.1c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.96 10.96 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.73.8 1.18 1.82 1.18 3.08 0 4.42-2.7 5.4-5.26 5.68.41.35.78 1.04.78 2.1v3.11c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z"/></svg>
          GitHub
        </a>
        <a class="link-btn" href="${p.demo ?? '#'}" target="_blank" rel="noopener" aria-disabled="${demoDisabled}">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7ZM5 5h6V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6h-2v6H5V5Z"/></svg>
          Demo
        </a>
      </div>
    </article>
  `;
}

async function loadProjects() {
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;
  try {
    const res = await fetch('/api/projects');
    ALL_PROJECTS = await res.json();
    renderProjects('All');
    // Re-observe newly added reveal cards
    grid.querySelectorAll('.project-card.reveal').forEach(el => revealObserver.observe(el));
  } catch (err) {
    grid.innerHTML = `<p class="section-sub">Could not load projects: ${escapeHtml(err.message)}</p>`;
  }
}

function renderProjects(filter) {
  const grid = document.getElementById('projectsGrid');
  const list = filter === 'All' ? ALL_PROJECTS : ALL_PROJECTS.filter(p => p.category === filter);
  if (!list.length) {
    grid.innerHTML = `<p class="section-sub">No projects in this category yet.</p>`;
    return;
  }
  grid.innerHTML = list.map(projectCard).join('');
  // Bind toggles
  grid.querySelectorAll('.highlights-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      const list = btn.nextElementSibling;
      list?.classList.toggle('is-open', !open);
    });
  });
  grid.querySelectorAll('.project-card.reveal').forEach(el => revealObserver.observe(el));
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderProjects(btn.dataset.filter);
  });
});

loadProjects();
