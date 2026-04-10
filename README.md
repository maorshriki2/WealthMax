## WealthMax (scaffold)

Mobile-first personal finance dashboard PWA (frontend) + FastAPI (backend).

### Prereqs
- Node.js (LTS recommended)
- Python 3.11+ recommended

### Run backend (FastAPI)
From `c:\WealthMax\backend`:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend will be at `http://localhost:8000`.

### Run frontend (Vite)
From `c:\WealthMax\frontend`:

```powershell
npm install
npm run dev
```

Frontend will be at `http://localhost:5173`.

### API
- `GET /api/transactions` → dummy credit card transactions

