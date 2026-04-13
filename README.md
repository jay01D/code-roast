# CodeRoast

Paste code, pick a reviewer (Linus Torvalds, DHH, your toxic ex-manager, a Java enterprise architect, ...), get a code review in their voice.

A learning project showcasing prompt engineering, LLM personality control, and a clean full-stack flow.

---

## What it does

1. You paste code (or a git diff) into a textarea.
2. You pick one of seven reviewer personalities.
3. The backend builds a system prompt for that personality and sends your code to GPT-4o-mini.
4. The review comes back as Markdown and gets rendered with code blocks.
5. Each review is saved to MongoDB and shown in a sidebar so you can revisit past roasts.

---

## The seven reviewers

| Reviewer                    | Voice                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------ |
| 🐧 **Linus Torvalds**       | Brutal honesty. Calls bad design garbage. Focuses on simplicity and data structures. |
| 🛤️ **DHH**                  | Opinionated minimalist. Hates unnecessary abstraction. "You don't need that."        |
| 📅 **Toxic Ex-Manager**     | Passive-aggressive. Nitpicks formatting. Wants to schedule a 1:1.                    |
| 🚀 **HN Intern**            | Suggests every shiny new lib. "Have you tried Bun? Or Zig?"                          |
| 😴 **Tired Senior**         | "lgtm 👍 ship it." Refuses to engage.                                                |
| 🏛️ **Enterprise Architect** | Wants AbstractFactoryStrategyBuilders for everything.                                |
| 🧠 **Karpathy**             | Calm, academic, first-principles, references papers.                                 |

Personalities are just system prompts in `server/src/data/personalities.ts`. Add your own by adding a new entry there + a matching entry in `client/src/data/reviewers.ts`.

---

## Stack

### Frontend (`client/`)

| Library                         | Why                                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **React 18**                    | Standard UI library.                                                                                                                       |
| **Vite**                        | Fast dev server + build tool.                                                                                                              |
| **TypeScript**                  | Catches type bugs at compile time.                                                                                                         |
| **Tailwind CSS**                | Utility-first styling — no separate CSS files.                                                                                             |
| **react-markdown + remark-gfm** | Renders the GPT response (which is Markdown) into proper HTML — code blocks, lists, headings. GFM adds GitHub-flavored extras like tables. |

### Backend (`server/`)

| Library              | Why                                                                 |
| -------------------- | ------------------------------------------------------------------- |
| **Express**          | Minimal web framework for Node.                                     |
| **TypeScript + tsx** | TS for safety. `tsx` runs TS files directly in dev — no build step. |
| **Mongoose**         | ODM for MongoDB — define a schema, get typed methods.               |
| **openai**           | Official SDK. Used for the GPT-4o-mini chat completions call.       |
| **cors**             | Lets the frontend (port 5174) talk to the backend (port 4001).      |
| **dotenv**           | Loads `.env` into `process.env`. Keeps the API key out of code.     |

### Infrastructure

| Tool                        | Why                                                                     |
| --------------------------- | ----------------------------------------------------------------------- |
| **Docker + docker-compose** | Runs MongoDB in a container — no need to install Mongo on your machine. |
| **MongoDB 7**               | Document database. Each review is one document.                         |

---

## Setup

### 1. Prerequisites

- Node.js 18+
- Docker Desktop (running)
- An OpenAI API key — get one at https://platform.openai.com/api-keys

### 2. Start MongoDB

```bash
cd ~/Desktop/code-roast
docker compose up -d
```

This starts a Mongo container on `localhost:27018`. (Port 27018 instead of the default 27017 so it can coexist with WhisprClone's Mongo if you have that running.)

### 3. Backend

```bash
cd server
cp .env.example .env
# Open .env and paste your OpenAI key into OPENAI_API_KEY
npm install
npm run dev
```

Backend will run at `http://localhost:4001`. You should see:

```
connected to mongodb
code-roast server listening on http://localhost:4001
```

### 4. Frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

Frontend will run at `http://localhost:5174`. Open it in your browser.

### 5. Use it

- Paste any code into the textarea (a function, a snippet, a git diff)
- Pick a reviewer card
- Click "Get Review"
- Wait ~3-5 seconds
- Read the review, hit "Copy review" if you like it
- Past reviews show up in the right sidebar — click any to reload it

---

## Project structure

```
code-roast/
├── docker-compose.yml         # MongoDB container (port 27018)
├── README.md                  # this file
│
├── client/                    # React frontend (port 5174)
│   └── src/
│       ├── App.tsx                          # main page — wires it all together
│       ├── main.tsx                         # React entry point
│       ├── index.css                        # Tailwind imports
│       ├── components/
│       │   ├── CodeInput.tsx                # the dark textarea
│       │   ├── ReviewerPicker.tsx           # card grid for reviewer selection
│       │   ├── ReviewDisplay.tsx            # markdown-rendered review + copy button
│       │   └── HistorySidebar.tsx           # past reviews list
│       └── data/
│           └── reviewers.ts                 # UI metadata for each reviewer (name, emoji, tagline)
│
└── server/                    # Express backend (port 4001)
    └── src/
        ├── index.ts                         # server bootstrap
        ├── db/
        │   ├── connect.ts                   # mongoose connection
        │   └── Review.ts                    # mongo schema for one review
        ├── data/
        │   └── personalities.ts             # the system prompts (the soul of the app)
        ├── services/
        │   └── generateReview.ts            # GPT call
        └── routes/
            ├── review.ts                    # POST /review
            └── reviews.ts                   # GET /reviews + GET /reviews/:id
```

---

## How the flow works (data path)

```
[Browser]                                  [Backend]                      [OpenAI]      [MongoDB]
   |                                          |                              |              |
   | paste code, pick reviewer, click button  |                              |              |
   |                                          |                              |              |
   |--- POST /review { code, reviewerId } --->|                              |              |
   |                                          |                              |              |
   |                                          | look up personality          |              |
   |                                          | (system prompt) by id        |              |
   |                                          |                              |              |
   |                                          |--- chat.completions.create -->|              |
   |                                          |    [system: personality,     |              |
   |                                          |     user: "review this code"]|              |
   |                                          |<-- review text (markdown) ---|              |
   |                                          |                              |              |
   |                                          |--- save Review ----------------------------->|
   |                                          |<-- saved doc ---------------------------------|
   |                                          |                              |              |
   |<-- { reviewId, reviewerId, reviewText } -|                              |              |
   |                                          |                              |              |
   | render markdown                          |                              |              |
   | refresh history sidebar                  |                              |              |
```

---

## Cost (running yourself)

- GPT-4o-mini: ~$0.001 per review
- Mongo: free (local Docker)

100 reviews per month ≈ **$0.10**. This is essentially free to run.

---

## What's NOT included (and what you'd add next)

| Feature                    | Why skipped                        | How you'd add it                                                                                     |
| -------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Chat / follow-up           | One-shot keeps the demo clean      | Switch to a Conversation schema with a `messages` array; chain previous turns into the next API call |
| Streaming response         | Loader is fine for an MVP          | Use OpenAI SDK's `stream: true`, return a Server-Sent Events response, append chunks in the UI       |
| Syntax highlighting        | Adds a heavy dep                   | Add `react-syntax-highlighter` and use it in the `code` renderer of `ReviewDisplay.tsx`              |
| Auth                       | Single-user learning project       | Add JWT + a User model; scope reviews to userId                                                      |
| Custom personality builder | Would need a UI for prompt editing | Move personalities into Mongo + add a CRUD UI                                                        |

---

## Resume bullets

- Built a full-stack web app where users get AI code reviews in the voice of distinct developer personas (Linus Torvalds, DHH, etc.) using React, Express, TypeScript, MongoDB, and the OpenAI API.
- Designed a personality system in which each reviewer is defined by a tunable system prompt, making the app extensible without code changes.
- Implemented Markdown rendering with GitHub-flavored extensions for review output, including styled code blocks.
- Containerized MongoDB via Docker Compose with a non-default port to enable side-by-side running with other local projects.

---

## Likely interview questions (and how to answer)

### "Walk me through the architecture."

React frontend with three main components: a code input textarea, a card grid for picking a reviewer personality, and a Markdown-rendered review display. The user clicks a reviewer card and submits — the frontend POSTs `{ code, reviewerId }` to an Express backend. The backend looks up the system prompt for that reviewer (stored in a single TS file), sends it to GPT-4o-mini along with the user's code, saves the response in MongoDB via Mongoose, and returns the review as Markdown. The frontend renders it with `react-markdown`. A right-side sidebar lists past reviews and reloads any of them on click.

### "Why store the personalities in code instead of the database?"

For an MVP with a fixed set of personalities, code is simpler — no migrations, no admin UI needed, version-controlled with the rest of the project. If I wanted users to author their own reviewers, I'd move them to Mongo and add a CRUD UI. That's a Phase 2 decision.

### "How does the personality control actually work?"

It's pure prompt engineering. Each personality is a system prompt that defines voice, focus areas, and pet peeves — no fine-tuning, no custom model. The `temperature: 0.8` setting on the API call lets each reviewer feel a bit different across calls instead of robotic. The system prompt is the "control surface" — small wording changes in the prompt produce noticeably different outputs.

### "Why React Markdown? Why not just dump the response in a `<pre>`?"

GPT returns Markdown — headings, lists, fenced code blocks. Dumping it raw would show the literal `**` and backticks. `react-markdown` parses it into proper React elements. I added `remark-gfm` for tables and task lists, which GPT sometimes uses. I also customized the `code` renderer so inline code and fenced code blocks have different styles.

### "Why MongoDB?"

Each review is a self-contained document — no relations to other tables. Mongo's flexibility fits. If I added users → projects → reviews with shared tags and complex queries, I'd switch to Postgres for the relational model.

### "Why is the Mongo container on a different port?"

I have another local project also using Mongo on the default 27017. Mapping this container to host port 27018 (with `27018:27017` in docker-compose) lets both projects run side-by-side without conflict. Inside the container, Mongo still listens on its default 27017.

### "How would you scale this?"

The bottleneck is OpenAI latency (~2-5s per review), not the server. I'd add: (1) request queuing with BullMQ + Redis so users can fire-and-forget and poll, (2) per-user rate limits, (3) caching identical (code, reviewer) pairs, (4) streaming responses so the perceived latency drops. For costs, I'd let users bring their own API key for high volume.

### "How would you add chat / follow-up to this?"

Add a `Conversation` schema with `{ code, reviewerId, messages: [{ role, content, ts }] }`. The route appends each new user message and sends the full message history to GPT. UI becomes a chat thread instead of a single result panel. Trade-off: context window grows so cost grows; eventually need summarization/truncation.

### "What did you learn building this?"

Three things: (1) prompt engineering matters more than model choice for this kind of UX — the difference between a generic review and a "Linus said this" review is purely in the system prompt; (2) Markdown is the right LLM output format for anything multi-line and structured; (3) saving everything to Mongo was free insurance — I could iterate on prompts and replay past reviews against the new prompt without losing any data.

---

## License

Personal learning project. No license — do whatever you want with it.
