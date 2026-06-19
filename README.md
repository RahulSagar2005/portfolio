# Portfolio — AI / ML · Java Backend Engineer

A dark, terminal-aesthetic, single-page portfolio site with a FastAPI backend and vanilla HTML/CSS/JS frontend.

**Stack:** Python 3.11+ · FastAPI · Pydantic v2 · Vanilla JS (no framework, no bundler)

---

## ✨ Features

- 🎯 **Hero** with canvas particle network + cycling typewriter tagline
- 👤 **About** section with terminal-style bio and monogram avatar
- 🧠 **Skills** grouped by category, animated proficiency bars on scroll
- 🚀 **Projects** grid with category filter and expandable highlights
- ✉️ **Contact form** with client-side validation, honeypot, async POST
- 📱 **Mobile-first** responsive layout with hamburger nav
- ♿ **Accessible**: semantic HTML, ARIA labels, reduced-motion support
- 🏎️ **Fast**: target Lighthouse 90+ Performance / 100 Accessibility
- 🔌 **No build step** — just `uvicorn` and a browser

---

## 🚀 Quick Start (Local Dev)

```bash
# 1. Clone / navigate to the project
cd Portfolio

# 2. Create a virtual environment
python -m venv venv

# 3. Activate it
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS / Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. (Optional) Configure contact form — copy and fill in real SMTP values
cp .env.example .env

# 6. Run the server
uvicorn backend.main:app --reload --port 8000
```

Open **http://localhost:8000** in your browser.

> The site is fully usable *without* a `.env` file — the contact form will return a generic 500 error if SMTP is not configured. Everything else works out of the box.

---

## 🐳 Docker

```bash
docker build -t portfolio .
docker run -p 8000:8000 --env-file .env portfolio
# or
docker compose up --build
```

---

## ☁️ Production Deployment

The included `Dockerfile` is production-ready. Quick deploy options:

- **Railway** / **Render** / **Fly.io**: connect the repo, set the start command to `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`, add your `.env` vars in the dashboard.
- **Gunicorn** (behind nginx): `gunicorn backend.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000`

For any platform, expose port `8000` and make sure `SMTP_*` (or `SENDGRID_API_KEY`) env vars are set if you want the contact form to actually send mail.

---

## ✏️ Customizing Content (No Code Required)

All user-facing content lives in **JSON files** at the project root. Edit them, refresh the browser — done.

### Add / edit projects
Edit **`backend/data/projects.json`**. Each entry follows this shape:

```json
{
  "id": "unique-slug",
  "title": "Project Title",
  "description": "One-paragraph summary.",
  "tags": ["Python", "PyTorch"],
  "category": "GenAI",
  "github": "https://github.com/you/repo",
  "demo": "https://your-demo.com",
  "highlights": ["Bullet 1", "Bullet 2"]
}
```

Valid `category` values: `GenAI`, `Agentic AI`, `CV`, `NLP`, `MLOps`. (The frontend filter shows these plus an `All` option.)

### Add / edit skills
Edit **`backend/data/skills.json`**. Top-level array of categories; each category has skills with a `level` (0–100) that drives the animated bar.

### Update your name, bio, and links
Open **`frontend/index.html`** and search for:
- The `<h1>` inside the `#home` section — that's your name
- The terminal block in the `#about` section — your bio lines
- The footer social icons — your GitHub / LinkedIn / email

### Replace the resume PDF
Drop your own file at **`frontend/static/resume.pdf`**. The "Download Resume" button in the hero links directly to it.

To regenerate a fresh sample resume:

```bash
python scripts/build_resume.py
```

### Replace the avatar
Replace **`frontend/static/avatar.svg`** with your own (keep the same filename) — it's a circular monogram by default. For a photo, change the `<img src="/static/avatar.svg">` in `index.html` to point to your image.

---

## 📁 Project Structure

```
portfolio/
├── backend/
│   ├── main.py                 # FastAPI entrypoint
│   ├── routers/                # /api/projects, /api/skills, /api/contact
│   ├── models/schemas.py       # Pydantic v2 models
│   ├── utils/mailer.py         # SendGrid + SMTP fallback
│   └── data/                   # projects.json, skills.json
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   ├── js/                     # app, typewriter, particles, contact
│   └── static/                 # avatar.svg, favicon.svg, resume.pdf
├── scripts/
│   └── build_resume.py         # regenerates the sample resume.pdf
├── requirements.txt
├── .env.example
├── Dockerfile
└── docker-compose.yml
```

---

## 🔌 API Reference

| Method | Path              | Body                  | Returns                              |
| ------ | ----------------- | --------------------- | ------------------------------------ |
| GET    | `/api/projects`   | —                     | `Project[]` (from `projects.json`)   |
| GET    | `/api/skills`     | —                     | `SkillCategory[]` (from `skills.json`) |
| POST   | `/api/contact`    | `ContactForm` (JSON)  | `{ "status": "success", ... }`       |
| GET    | `/`               | —                     | Static frontend (`index.html`)       |

Interactive API docs at **http://localhost:8000/docs**.

---

## 🛠️ Tech Notes

- All Python endpoints are `async def`.
- Pydantic v2 syntax (`model_config = ConfigDict(...)`).
- No JS bundler — `app.js` is loaded as an ES module and imports the others.
- Particle canvas pauses when the tab is hidden; both particles and typewriter respect `prefers-reduced-motion`.
- The contact form has a hidden honeypot field; if filled, the server silently drops the message.

---

## 📜 License

MIT — fork, remix, ship. Replace the sample persona and project data with your own.
uvicorn backend.main:app --reload --port 8000