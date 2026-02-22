<div align="center">

# 🩺 MedicoAI

**AI-Powered Study Companion for Medical Students**

Built with Next.js 16 · Vercel AI SDK · Neon Postgres · Shadcn UI

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FDebsmit16%2FSreeza&env=DATABASE_URL,AUTH_SECRET,GROQ_API_KEY)

</div>

---

## Features

| Module | Description |
|--------|-------------|
| **AI Tutor** | Explain any medical topic with streaming Markdown responses |
| **Smart Quizzes** | Generate MCQs from any topic; scores auto-update chapter mastery |
| **Flashcards** | AI-generated cards with SM-2 spaced repetition scheduling |
| **Document Q&A** | Upload PDFs/images → OCR → keyword-chunked retrieval → AI answers |
| **Revision Sheets** | One-click revision notes with mnemonics & key points |
| **Diagram Generator** | AI-generated Mermaid diagrams for any medical concept |
| **Study Planner** | Subject/chapter management with mastery tracking |
| **Analytics Dashboard** | Real-time stats — study time, quiz scores, weak chapters, flashcard due count |
| **PWA** | Installable on mobile with offline caching via service worker |

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, Turbopack)
- **AI:** Vercel AI SDK v6 with Groq (default), OpenRouter, or OpenAI
- **Database:** Neon Postgres (serverless) + Drizzle ORM
- **Auth:** NextAuth v5 (Credentials provider, JWT sessions)
- **UI:** Shadcn UI (new-york), Tailwind CSS 4, Framer Motion
- **OCR:** Tesseract.js (client-side)
- **Themes:** next-themes (persistent dark/light mode)

## Getting Started

### Prerequisites

- Node.js 18+
- A [Neon](https://neon.tech) Postgres database
- A [Groq](https://console.groq.com) API key (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/Debsmit16/Sreeza.git
cd Sreeza
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your values:

```env
DATABASE_URL=postgresql://user:pass@your-neon-host/neondb?sslmode=require
AUTH_SECRET=<run: npx auth secret>
AI_PROVIDER=groq
GROQ_API_KEY=gsk_...
AI_DAILY_LIMIT=50
```

### 3. Push Database Schema

```bash
npx drizzle-kit push
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── ai/          # 7 AI endpoints (explain, quiz, flashcards, etc.)
│   │   ├── analytics/   # Aggregated user stats
│   │   ├── auth/        # NextAuth handler
│   │   ├── chapters/    # Chapter CRUD
│   │   ├── documents/   # Document upload & management
│   │   ├── flashcards/  # Save, review (SM-2), list
│   │   ├── quiz-results/# Score tracking + mastery recalculation
│   │   ├── register/    # User registration
│   │   ├── revision-logs/
│   │   ├── study-plans/ # Study plan CRUD
│   │   └── subjects/    # Subject CRUD
│   └── dashboard/       # 8 dashboard pages
├── components/
│   ├── theme-provider.tsx
│   ├── pwa-install-prompt.tsx
│   └── ui/              # Shadcn components
└── lib/
    ├── ai.ts            # Multi-provider AI config
    ├── ai-prompts.ts    # System prompts for each AI feature
    ├── auth.ts          # NextAuth config
    ├── chunk-search.ts  # Keyword-based document chunking & scoring
    ├── errors.ts        # Centralized error classes + errorResponse()
    ├── rate-limit.ts    # Atomic per-user daily rate limiting
    ├── session.ts       # Session helper
    ├── utils.ts         # SM-2 algorithm, mastery scoring
    ├── validations.ts   # Zod v4 schemas for all endpoints
    └── db/
        ├── index.ts     # Lazy Drizzle client (Neon serverless)
        └── schema.ts    # Full Postgres schema (11 tables)
```

## Deploy to Vercel

1. Import this repo in [Vercel](https://vercel.com/new)
2. Add environment variables (see above)
3. Deploy — no config overrides needed

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/register` | Create account |
| POST | `/api/ai/explain` | Explain a topic (streaming) |
| POST | `/api/ai/summarize` | Summarize text (streaming) |
| POST | `/api/ai/quiz` | Generate MCQs (streaming) |
| POST | `/api/ai/flashcards` | Generate flashcards |
| POST | `/api/ai/revision` | Generate revision sheet (streaming) |
| POST | `/api/ai/diagram` | Generate Mermaid diagram |
| POST | `/api/ai/document-qa` | Q&A over uploaded documents (streaming) |
| GET/POST | `/api/subjects` | List / create subjects |
| GET/PATCH/DELETE | `/api/subjects/[id]` | Read / update / delete subject |
| GET/POST | `/api/chapters` | List / create chapters |
| PATCH/DELETE | `/api/chapters/[id]` | Update / delete chapter |
| GET/POST | `/api/documents` | List / upload documents |
| DELETE | `/api/documents?id=` | Delete document (owner-verified) |
| GET/POST/PATCH | `/api/flashcards` | Flashcard CRUD + SM-2 review |
| GET/POST | `/api/quiz-results` | Quiz result tracking |
| GET/POST | `/api/study-plans` | Study plan management |
| GET/POST | `/api/revision-logs` | Revision history |
| GET | `/api/analytics` | Aggregated dashboard stats |

## License

MIT
