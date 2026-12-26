# Potato HR

**We don't judge people. Just their bullet points.**

Potato HR is a playful, editorial AI resume review web app. Upload a real resume (`PDF`, `DOCX`, or `TXT` up to 5 MB), choose one of six distinct Potato HR personalities, pick your roast heat level, and receive a structured, constructive, shareable critique grounded strictly in what you wrote.

---

## Key Features

- **Real Document Extraction (Browser-Side)**
  - `PDF` via `pdfjs-dist` (bundled local worker, detects password-protected & scanned image-only PDFs)
  - `DOCX` via `mammoth`
  - `TXT` UTF-8 text validation (rejects binary files)
  - Magic-byte signature checks, 5 MB file limit, empty/corrupt handling
- **Six Distinct Potato Personalities**
  1. **The Overly Nice Potato** (`sweet`)
  2. **Flirty Potato** (`flirty` — strictly PG-rated, resume-focused)
  3. **Bossy Potato** (`bossy`)
  4. **Indian Mom Potato** (`indian_mom` — affectionate, respectful, zero background assumptions)
  5. **Gen Z Potato** (`gen_z` — playful and readable)
  6. **FBI Potato** (`fbi` — evidence-obsessed)
- **Three Roast Heat Levels**: Lightly Toasted (`mild`), Golden Brown (`medium`), Extra Crispy (`crispy`).
- **Fairness Across Career Stages**: Explicitly adapts evaluation criteria for students, freshers, internship applicants, early-career, and experienced candidates.
- **Honest AI Analysis (`POST /api/roast`)**:
  - Uses `@google/genai` Interactions API (`ai.interactions.create`) with `store: false` and structured JSON schema output.
  - Anti-fabrication prompt rules: never invents jobs, metrics, or achievements; rewrites use bracketed placeholders like `[X%]` whenever a metric is missing.
  - Bounded retry for transient provider failures, timeout handling, and sliding-window rate limiting using hashed IPs.
- **Shareable, Printable Report**:
  - Official Verdict, Reality Check, Strengths, Red Flags, expandable Section-by-Section Roast, Glow-Up Plan, Before vs After rewrites, and Final Words.
  - Download as a self-contained HTML report (XSS-escaped), Save PDF via browser print layout, or Share via Web Share API / clipboard fallback (never shares original resume text).
- **Privacy First**:
  - Resumes are never stored in `localStorage` or permanently saved by Potato HR.
  - Resume contents are never logged on the server.
  - Credentials stay strictly server-side in `GEMINI_API_KEY`.

---

## Project Structure

```text
api/
  roast.ts                # Vercel serverless function entry point
server/
  config.ts               # Server env vars, model selection, limits
  personalities.ts        # Distinct system prompts for all 6 personalities & 3 intensities
  promptBuilder.ts        # Fairness, anti-fabrication, and injection-boundary prompts
  rateLimiter.ts          # Hashed-IP sliding-window rate limiter
  validation.ts           # Zod request/report schemas + Gemini JSON Schema
  geminiService.ts        # @google/genai Interactions API client with timeout & retry
  roastHandler.ts         # Framework-agnostic handler shared by Express & Vercel
server.ts                 # Local full-stack Express + Vite middleware server
src/
  shared/                 # Types, constants, and client-safe personality metadata
  utils/                  # File validation, PDF/DOCX/TXT extraction, safe export/share
  services/               # Frontend fetch wrapper for /api/roast
  components/             # Navbar, Hero, HowItWorks, Gallery, Workspace, Loading, Report, ErrorBanner, Footer
  App.tsx                 # Main view & state orchestration
tests/                    # Unit & integration tests (node:test + tsx)
vercel.json               # Vercel routing & function timeout configuration
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env`):

```env
GEMINI_API_KEY=your_real_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

- `GEMINI_API_KEY` *(required)*: Server-side API key from Google AI Studio. Never prefix with `VITE_`.
- `GEMINI_MODEL` *(optional)*: Overrides the default model (`gemini-3.5-flash-lite`).

---

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

### Scripts

- `npm run dev` — Start Express server with Vite middleware on port 3000
- `npm run build` — Build production frontend bundle into `dist/`
- `npm run start` — Serve production build and `/api/roast`
- `npm run lint` — TypeScript type check (`tsc --noEmit`)
- `npm test` — Run unit & integration test suite

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Confirm Framework Preset is **Vite** (configured automatically by `vercel.json`).
4. Add environment variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (optional, defaults to `gemini-helium`)
5. Deploy and test:
   - Upload a real text-based PDF, DOCX, and TXT resume.
   - Confirm `POST /api/roast` returns a structured 200 report.
   - Verify invalid files, scanned PDFs, and mobile layouts (`360px`, `390px`, `768px`, `1024px`, `1440px`).

---

## Manual QA Resume Test Matrix

Test the live AI integration against these five resume profiles:

1. **College fresher** (coursework + academic projects, no full-time jobs) — verify no unfair tenure penalty.
2. **Student with multiple internships** — verify internships are recognized accurately.
3. **Experienced software developer** — verify higher bar for ownership & measurable outcomes.
4. **Non-technical business analyst** — verify domain-relevant critique without tech-only bias.
5. **Vague claim-heavy resume** ("team player", "hardworking", zero metrics) — verify constructive guidance asking for concrete proof without fabricating numbers.
