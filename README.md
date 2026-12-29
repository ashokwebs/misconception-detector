# Misconception Detector

![Misconception Detector Logo](./frontend/public/logo.png)

> AI-powered educational tool that diagnoses *why* students get things wrong — not just that they did.

---

## Overview

Many wrong answers come from an idea that makes sense to the student but is not true. This tool names that idea. Instead of "Wrong — the answer is X," students receive a named misconception, an explanation anchored to their own words, and the correct understanding in plain language. Teachers get a live class-wide map of which mental models need correcting.

---

## Project Structure

```
misconception-detector/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Student and Teacher views
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # API client, utilities
│   │   └── types/         # TypeScript interfaces
│   └── ...
├── backend/           # Express + Node.js API
│   ├── src/
│   │   ├── routes/        # API route handlers
│   │   ├── middleware/     # Auth, logging, error handling
│   │   └── lib/           # AI client, data store
│   └── ...
└── package.json       # Root monorepo scripts
```

---

## Setup

### Prerequisites
- Node.js 18+
- A [Groq API key](https://console.groq.com)

### Installation

```bash
# Clone and install all dependencies
git clone https://github.com/ashokwebs/misconception-detector.git
cd misconception-detector
npm run install:all
```

### Environment Variables

**Backend** — create `backend/.env`:
```env
GROQ_API_KEY=...
PORT=3001
NODE_ENV=development
```

**Frontend** — create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

### Development

```bash
# Runs both frontend (port 5173) and backend (port 3001)
npm run dev
```

### Production

```bash
npm run build    # Builds frontend to frontend/dist/
npm start        # Starts backend (serves API on port 3001)
```

---

## How It Works

1. **Student** picks a topic, reads a question, explains their reasoning
2. **Backend** sends the answer to a Llama model on Groq, which must reply in a fixed JSON format
3. **Backend** checks every field of the reply and rejects it if anything is missing or malformed
4. **Student** sees the named misconception and where their thinking diverged
5. **Check question**: the student gets a new situation that only comes out right if the misconception is gone
6. **Teacher view** shows how common each misconception is, and how many students got past it

Without an API key the app says so. It never shows a made-up diagnosis.

## Limits

- This is a prototype. Accounts and answers are kept in memory, passwords are not hashed, and the teacher login is a public test account. Do not enter real student data.
- The AI can misread an answer or name the wrong misconception. Treat it as a prompt for discussion, not a grade.
- It has not been tested with a real class, so there is no evidence yet that it improves learning.
- The three answers marked "sample" in the teacher view are examples, not real students.

## Tests

```bash
npm test --prefix backend
```

---

## Extending

- **Persistence**: swap the in-memory store (`backend/src/lib/store.ts`) for a database (Postgres, Supabase, MongoDB)
- **Class codes**: add a join-code system so multiple students submit to the same session
- **Custom questions**: let teachers upload their own questions via the teacher UI
- **LMS integration**: expose a webhook endpoint compatible with Google Classroom or Moodle

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| AI | Groq API (Llama 3.1 8B by default) |
| State | React Query + Zustand |

---

## License

MIT
