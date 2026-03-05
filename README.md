# Search Enginee UI

A Next.js (App Router) client-side chat UI that:
- Sends a question to the QnA API
- Displays the answer in Markdown
- Shows source books
- Lets you open and browse source pages (image + text) via the Book service

> Audio/TTS is removed.

---

## Tech Stack
- Next.js (React)
- Tailwind CSS
- axios (Book service calls)
- react-markdown + remark-gfm (Markdown rendering)
- lucide-react (icons)

---

## Prerequisites
- Node.js **18+**
- npm / yarn / pnpm
- Access to these internal services (must be reachable from your machine/server):

### QnA API
- `POST http://10.4.16.40:7000/vidhan-sabha-ask/`

### Book API
- `GET  http://10.4.16.40:6556/search/api/book/:bookId`
- `GET  http://10.4.16.40:6556/search/api/book/:bookId/pages/`
- Page files used by UI:
  - `http://10.4.16.40:6556{page.image}`
  - `http://10.4.16.40:6556{page.txt_file}`

---

## Setup

### 1) Install dependencies
```bash
npm install
# or
yarn
# or
pnpm install

