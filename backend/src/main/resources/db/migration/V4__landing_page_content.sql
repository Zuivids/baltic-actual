-- Editable page content, one JSON document per page. The admin panel changes it afterwards.
CREATE TABLE page_content (
    page_key   VARCHAR(50) NOT NULL,
    content    LONGTEXT    NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (page_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO page_content (page_key, content, updated_at) VALUES ('home', '{
  "hero": {
    "image": "/images/ig-1.jpg",
    "eyebrow": "Baltic Region · Est. Tactical Ops",
    "titleLine1": "REAL TRAINING.",
    "titleHighlight": "REAL RANGE.",
    "titleLine3": "NO SHORTCUTS.",
    "lead": "Baltic Actual runs live-fire shooting range experiences and military-style tactical training across the Baltics — built for those who want the genuine thing, not a simulation.",
    "primaryButton": "Book The Range",
    "secondaryButton": "Follow @baltic_actual"
  },
  "marquee": ["Discipline", "Precision", "Tactical Training", "Live-Fire Range", "Baltic Actual"],
  "about": {
    "image": "/images/ig-4.jpg",
    "tag": "Baltic Actual",
    "eyebrow": "Who We Are",
    "title": "Built On The Range, Not In A Classroom",
    "paragraphs": [
      "Baltic Actual was built for people who want to test themselves against real conditions — a live-fire range, real gear, real instruction. No gimmicks, no simulators standing in for the real thing.",
      "Whether you''re booking a first-timer session or bringing a full squad for a corporate or group event, every session is run by experienced instructors with safety and precision first."
    ],
    "stats": [
      {"value": "500+", "label": "Sessions Run"},
      {"value": "3", "label": "Baltic Countries"},
      {"value": "100%", "label": "Live-Fire"}
    ]
  },
  "services": {
    "eyebrow": "What We Run",
    "title": "Operations & Experiences",
    "cards": [
      {"title": "Shooting Range Sessions", "text": "Live-fire range time for first-timers through experienced shooters, fully supervised."},
      {"title": "Tactical Training", "text": "Military-style drills and instruction focused on discipline, control, and real fundamentals."},
      {"title": "Group & Corporate Events", "text": "Team-building and private group sessions run under real, controlled conditions."},
      {"title": "Gear & Apparel", "text": "Tactical gear and Baltic Actual merch —"}
    ]
  },
  "gallery": {
    "eyebrow": "@baltic_actual",
    "title": "Take A Look",
    "images": ["/images/ig-1.jpg", "/images/ig-2.jpg", "/images/ig-4.jpg", "/images/ig-5.jpg", "/images/ig-6.jpg"]
  },
  "cta": {
    "image": "/images/ig-2.jpg",
    "eyebrow": "Ready When You Are",
    "title": "Ready To Get On The Range?",
    "text": "Book a session and find out what real, live-fire training feels like.",
    "button": "Book The Shooting Range"
  }
}', UTC_TIMESTAMP(6));
