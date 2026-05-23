# 🪞 MiMo Mood Mirror

**Daily Mood Journal + AI Mood Analysis** powered by **MiMo V2.5** from Xiaomi.

A beautiful, personal mood journal that uses AI to analyze your emotions, provide insights, and track your emotional well-being over time.

![MiMo Mood Mirror](https://img.shields.io/badge/MiMo-V2.5-ec4899?style=flat-square&logo=xiaomi&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0109.0-009688?style=flat-square&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js&logoColor=white)

## ✨ Features

### 🤖 AI Mood Analysis
- **Write anything** — MiMo analyzes your emotions from natural language
- **Mood detection** — 12 mood types: happy, sad, anxious, grateful, excited, etc.
- **Mood score** — 1-10 scale with visual bar
- **Personal insight** — AI gives genuine, empathetic observations
- **Encouragement** — Warm, personal messages based on your entry

### 📊 Mood Tracking
- **Streak counter** — Track consecutive journal days
- **Weekly chart** — Visualize mood over 7 days
- **Mood distribution** — See which moods appear most
- **History** — Browse all past entries with mood emojis

### 💜 Beautiful UI
- **Dark theme** with mood-based gradients
- **Floating emojis** — Ambient mood decorations
- **Glass morphism** — Frosted glass card effects
- **Smooth animations** — Slide-up, float, pulse-glow
- **Responsive** — Works on mobile and desktop

## 🏗️ Architecture

```
┌──────────────────────────────────────┐
│        Frontend (Next.js)            │
│  ┌────────┐ ┌────────┐ ┌─────────┐ │
│  │ Write  │ │Result  │ │ Stats   │ │
│  │ View   │ │ View   │ │ View    │ │
│  └───┬────┘ └───┬────┘ └────┬────┘ │
└──────┼──────────┼───────────┼──────┘
       │          │           │
┌──────▼──────────▼───────────▼──────┐
│       FastAPI Backend              │
│  ┌──────────┐  ┌───────────────┐  │
│  │ Journal  │  │    Stats      │  │
│  │ Router   │  │    Router     │  │
│  └────┬─────┘  └───────┬───────┘  │
│       │                │          │
│  ┌────▼────────────────▼───────┐  │
│  │    MiMo V2.5 API Client    │  │
│  └─────────────┬───────────────┘  │
│                │                  │
│  ┌─────────────▼───────────────┐  │
│  │       SQLite Database       │  │
│  └─────────────────────────────┘  │
└────────────────────────────────────┘
```

## 🚀 Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Docker
```bash
docker-compose up --build
```

Access at `http://localhost:3000`

## 📡 API Endpoints

### Journal
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/journal` | Create entry (AI analyzes mood) |
| GET | `/api/journal` | List recent entries |
| GET | `/api/journal/today` | Check if already journaled today |
| GET | `/api/journal/streak` | Get journal streak |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats/overview` | Overall statistics |
| GET | `/api/stats/weekly` | Weekly mood data |
| GET | `/api/stats/timeline` | Mood timeline chart |
| GET | `/api/stats/weekly-summary` | AI weekly summary |

## 🤖 How AI Mood Analysis Works

1. User writes: *"Hari ini senang banget karena dapat kabar baik"*
2. MiMo V2.5 analyzes the text
3. Returns structured response:
   ```json
   {
     "mood": "happy",
     "mood_score": 8,
     "emoji": "😊",
     "color": "#22c55e",
     "insight": "Your happiness is tied to meaningful connection...",
     "encouragement": "Cherish these moments of connection...",
     "keywords": ["family", "gratitude", "good news"]
   }
   ```
4. Saved to database for tracking
5. Displayed with beautiful animations

## 🎭 Supported Moods

| Mood | Emoji | Score Range |
|------|-------|-------------|
| ecstatic | 🤩 | 9-10 |
| happy | 😊 | 7-8 |
| content | 😌 | 6-7 |
| grateful | 🙏 | 7-9 |
| excited | 🎉 | 7-9 |
| neutral | 😐 | 5-6 |
| tired | 😴 | 4-5 |
| anxious | 😰 | 3-5 |
| lonely | 😔 | 2-4 |
| sad | 😢 | 2-4 |
| stressed | 😤 | 2-4 |
| angry | 😠 | 1-3 |

## 📁 Project Structure

```
mimo-mood-mirror/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── database/db.py
│   ├── routers/
│   │   ├── journal.py
│   │   └── stats.py
│   └── services/mimo_client.py
├── frontend/
│   ├── pages/
│   │   ├── _app.tsx
│   │   └── index.tsx
│   ├── styles/globals.css
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🛡️ Tech Stack

| Component | Technology |
|-----------|------------|
| AI Model | MiMo V2.5 (Xiaomi) |
| Backend | Python FastAPI |
| Frontend | Next.js + Tailwind CSS |
| Database | SQLite |
| Design | Dark theme + Glass morphism |

## 📄 License

MIT License

---

**Built with 💜 for MiMo Orbit 100T**
