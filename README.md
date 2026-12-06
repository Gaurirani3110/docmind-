# App Developer Workspace

This workspace contains the **DocMind** full-stack application.

| Item | Description |
| --- | --- |
| `docmind/` | DocMind — AI document intelligence app (React + FastAPI) |
| `docmind/README.md` | Complete setup, API, AI, conversion and deployment guide |
| `index.html` | Unrelated existing file — not part of DocMind |
| `tickit_product_website (2).html` | Unrelated existing file — not part of DocMind |

---

## Start DocMind

### One-click (recommended)

1. Open `docmind\`
2. Double-click **`start-docmind.bat`**
3. Open <http://127.0.0.1:8000>

Demo login:

```
Email:    demo@docmind.app
Password: demo1234
```

Press **Ctrl+C** in the console window to stop the server.

### Command line

```powershell
cd docmind
.\start-docmind.ps1
```

Options:

```powershell
.\start-docmind.ps1 -Build          # rebuild frontend
.\start-docmind.ps1 -Port 8080      # different port
.\start-docmind.ps1 -Lan            # allow other devices on your network
.\start-docmind.ps1 -NoBrowser      # do not open a browser
```

### Manual

```powershell
cd docmind\frontend
npm run build

cd ..\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Then open <http://127.0.0.1:8000>.

---

## What DocMind does

- **SmartPage** — turn Word documents into one-page PDF/Word briefs
- **AI Document Chat** — ask questions with page-level citations
- **Study Studio** — notes, quizzes, flashcards and mind maps
- **Document Comparison** — see added, removed and rewritten sections
- **Word ⇄ PDF conversion** — both directions, with honest engine notes
- **Library, Dashboard and Settings** — upload, search, manage and customise

AI is optional. Without an `AI_API_KEY`, AI features show a clear setup message
instead of inventing answers. SmartPage local drafts and conversion still work.

---

## Requirements

- Python 3.10+ (virtual environment already created at `docmind\backend\.venv`)
- Node.js 18+ (dependencies already installed in `docmind\frontend\node_modules`)
- Optional: LibreOffice for high-fidelity Word → PDF
- Optional: Tesseract OCR for scanned PDFs

---

## Documentation

For full details — backend/frontend setup, AI provider configuration, conversion
matrix, API contracts, testing, data backup, LAN access, Windows auto-start and
troubleshooting — read:

**[docmind/README.md](docmind/README.md)**

---

## Data and backups

Local data is stored in `docmind\backend\data\`:

- `docmind.db` — SQLite database
- `uploads\` — original files
- `outputs\` — generated PDF/Word files

Back up that folder to preserve documents and conversations. Keep
`docmind\backend\.env` private because it contains the JWT secret and any AI key.
