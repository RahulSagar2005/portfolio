"""
Generate a one-page sample resume PDF using reportlab.

Run from the project root:

    python scripts/build_resume.py

This writes frontend/static/resume.pdf. Replace it (or update this script)
to swap in your real details.
"""
from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
)

# Resolve output path relative to this file: scripts/ -> ../frontend/static/resume.pdf
OUT = Path(__file__).resolve().parent.parent / "frontend" / "static" / "resume.pdf"

# ---- Theme ----
ACCENT = colors.HexColor("#00ff9d")
INK = colors.HexColor("#111618")
MUTED = colors.HexColor("#4a5568")
RULE = colors.HexColor("#1e2d2f")

styles = getSampleStyleSheet()

NAME = ParagraphStyle(
    "Name",
    parent=styles["Title"],
    fontName="Courier-Bold",
    fontSize=22,
    leading=26,
    textColor=INK,
    spaceAfter=2,
)
ROLE = ParagraphStyle(
    "Role",
    parent=styles["Normal"],
    fontName="Courier",
    fontSize=10,
    leading=12,
    textColor=ACCENT,
    spaceAfter=4,
)
META = ParagraphStyle(
    "Meta",
    parent=styles["Normal"],
    fontName="Courier",
    fontSize=9,
    leading=12,
    textColor=MUTED,
    spaceAfter=10,
)
SECTION = ParagraphStyle(
    "Section",
    parent=styles["Heading2"],
    fontName="Courier-Bold",
    fontSize=11,
    leading=14,
    textColor=ACCENT,
    spaceBefore=10,
    spaceAfter=4,
)
ITEM_TITLE = ParagraphStyle(
    "ItemTitle",
    parent=styles["Normal"],
    fontName="Courier-Bold",
    fontSize=10,
    leading=12,
    textColor=INK,
    spaceAfter=0,
)
ITEM_SUB = ParagraphStyle(
    "ItemSub",
    parent=styles["Normal"],
    fontName="Courier",
    fontSize=9,
    leading=11,
    textColor=MUTED,
    spaceAfter=2,
)
BULLET = ParagraphStyle(
    "Bullet",
    parent=styles["Normal"],
    fontName="Courier",
    fontSize=9,
    leading=12,
    textColor=INK,
    leftIndent=12,
    bulletIndent=0,
    spaceAfter=1,
)
SUMMARY = ParagraphStyle(
    "Summary",
    parent=styles["Normal"],
    fontName="Courier",
    fontSize=9.5,
    leading=13,
    textColor=INK,
    spaceAfter=4,
)


def p(text: str, style) -> Paragraph:
    return Paragraph(text, style)


def build() -> None:
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title="Rahul Sagar — Resume",
        author="Rahul Sagar",
    )

    story: list = []

    # ---- Header ----
    story.append(p("Rahul Sagar", NAME))
    story.append(p("> AI/ML Developer · Java Backend Engineer · BTech 3rd Year (IoT)", ROLE))
    story.append(
        p(
            "rahulsagarxgr2@gmail.com  •  +91-9876543210  •  "
            "github.com/RahulSagar2005  •  "
            "linkedin.com/in/rahul-sagar-60839634a  •  Gurgaon, India",
            META,
        )
    )
    story.append(HRFlowable(width="100%", thickness=0.6, color=RULE, spaceBefore=2, spaceAfter=4))

    # ---- Summary ----
    story.append(p("// SUMMARY", SECTION))
    story.append(
        p(
            "BTech 3rd-year student at DPGIT (IoT) with a CGPA of 8.13, building applied "
            "AI/ML and Java backend systems. Hands-on with retrieval-augmented generation, "
            "LangGraph agentic workflows, NLP pipelines, and recommender systems. "
            "Comfortable across the full Python data stack and Java enterprise patterns.",
            SUMMARY,
        )
    )

    # ---- Education ----
    story.append(p("// EDUCATION", SECTION))
    story.append(
        p("BTech — Electronics &amp; Communication (IoT) — DPGIT, MDU", ITEM_TITLE)
    )
    story.append(
        p(
            "2023 – 2027 (Expected) · CGPA: 8.13 · Coursework: Data Structures &amp; Algorithms, "
            "DBMS, Operating Systems, Computer Networks, Computer Organization &amp; Architecture",
            ITEM_SUB,
        )
    )
    story.append(Spacer(1, 4))
    story.append(p("Class XII (CBSE) — 86.4%", ITEM_TITLE))
    story.append(p("BPS International School, Pilani · 2023", ITEM_SUB))
    story.append(Spacer(1, 2))
    story.append(p("Class X (CBSE) — 90.4%", ITEM_TITLE))
    story.append(p("BPS International School, Pilani · 2021", ITEM_SUB))

    # ---- Experience ----
    story.append(p("// EXPERIENCE", SECTION))
    story.append(
        KeepTogether(
            [
                p("Project Intern (AI/ML) — Horizon Tech Labs", ITEM_TITLE),
                p("May 2025 – Jul 2025 · On-site, Gurgaon", ITEM_SUB),
                p("&bull; Built a tabular ML pipeline (Pandas, scikit-learn) to score vendor-risk", BULLET),
                p("&bull; Automated reporting: cut manual analyst hours by ~40%", BULLET),
                p("&bull; Wrote a Flask endpoint to expose model predictions to internal tools", BULLET),
                Spacer(1, 4),
            ]
        )
    )

    # ---- Selected projects ----
    story.append(p("// SELECTED PROJECTS", SECTION))
    projects = [
        ("VoiceRAG (Flask, Qdrant, Llama 3.1, TTS)",
         "End-to-end voice-enabled PDF Q&amp;A with multi-user auth, per-user API keys, and a query history view."),
        ("Multi-Variant LangGraph Chatbot",
         "5+ LangGraph variants: DB-backed, tool-use, RAG, MCP, and async — each with a Streamlit frontend and LangSmith tracing."),
        ("WhatsApp Chat Analyser (Streamlit, NLP)",
         "Activity heatmaps, word clouds, emoji stats; custom Hinglish stopword list for code-mixed Indian chats."),
        ("Movie &amp; Song Recommenders (scikit-learn)",
         "Content-based recommenders using cosine similarity over tags/genres/audio features."),
        ("Weather Prediction Model",
         "Supervised classification on meteorological features with EDA-driven preprocessing."),
    ]
    for title, desc in projects:
        story.append(p(f"<b>{title}</b> — {desc}", SUMMARY))

    # ---- Skills ----
    story.append(p("// SKILLS", SECTION))
    skills_line = (
        "<b>Languages:</b> Python, Java, SQL  &nbsp;·&nbsp;  "
        "<b>ML &amp; Data:</b> scikit-learn, Pandas, NumPy, Matplotlib, Recommender Systems  &nbsp;·&nbsp;  "
        "<b>GenAI &amp; Agentic:</b> LangGraph, MCP, RAG, Qdrant, Llama 3.1, LangSmith  &nbsp;·&nbsp;  "
        "<b>Backend:</b> Flask, Streamlit, SQLAlchemy, MySQL, REST API  &nbsp;·&nbsp;  "
        "<b>Tools:</b> Git, GitHub, VS Code, Jupyter"
    )
    story.append(p(skills_line, SUMMARY))

    # ---- Certifications ----
    story.append(p("// CERTIFICATIONS", SECTION))
    certs = [
        "Introduction to Generative AI — Google Cloud (Jul 2025)",
        "Generative AI for Everyone — DeepLearning.AI (Sep 2024)",
        "ChatGPT Prompt Engineering for Developers — DeepLearning.AI (Aug 2024)",
        "Supervised Machine Learning: Regression and Classification — DeepLearning.AI (Jun 2024)",
    ]
    for c in certs:
        story.append(p(f"&bull; {c}", BULLET))

    # ---- Achievements ----
    story.append(p("// ACHIEVEMENTS", SECTION))
    achievements = [
        "Won 1st prize in Codezen 2.0 inter-college coding competition (Apr 2025)",
        "Solved 250+ problems on LeetCode (current rating 1600+)",
        "Top 5 finalist in Smart India Hackathon 2024 internal round",
        "Active open-source contributor — 30+ contributions in the last year on GitHub",
    ]
    for a in achievements:
        story.append(p(f"&bull; {a}", BULLET))

    # Build
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc.build(story)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
