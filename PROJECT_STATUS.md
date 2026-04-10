# מצב הפרויקט (נכון לעכשיו)

## תקציר
הפרויקט `WealthMax` הוא scaffold של **דשבורד פיננסי Mobile-first כ־PWA** (Frontend) יחד עם **API בסיסי ב־FastAPI** (Backend). כרגע הוא מציג רשימת עסקאות שמגיעה מה־Backend מקובץ JSON מקומי.

## מבנה תיקיות וקבצים מרכזיים
- **`README.md`**: הוראות הרצה ל־Backend ול־Frontend + פירוט ה־API הזמין כרגע.
- **`frontend/`**: אפליקציית Vite (JS) עם TailwindCSS ו־PWA.
  - **`frontend/package.json`**: סקריפטים `dev/build/preview` ותלויות פיתוח (`vite`, `tailwindcss`, `postcss`, `autoprefixer`).
  - **`frontend/index.html`**: נקודת כניסה, חיבור ל־PWA (`manifest.webmanifest`) וטעינת `src/main.js`.
  - **`frontend/public/manifest.webmanifest`**: הגדרות PWA (שם, צבעים, מצב `standalone`, אייקונים).
  - **`frontend/src/main.js`**: UI “Dashboard” שמבצע `fetch` ל־API ומציג:
    - מצב טעינה
    - מצב שגיאה + כפתור Retry
    - מצב ריק
    - רשימת “Recent activity” וחישוב סכום “This month”
  - **`frontend/src/styles.css`**: Tailwind + סטיילים קטנים (כולל אפקט blur לכותרת).
  - **`frontend/vite.config.js`**: ריצה על פורט `5173` עם `strictPort: true`.
  - **`frontend/postcss.config.js`**, **`frontend/tailwind.config.js`**: קונפיג Tailwind/PostCSS.
- **`backend/`**: שירות FastAPI שמחזיר נתוני דמה.
  - **`backend/requirements.txt`**: `fastapi`, `uvicorn[standard]`.
  - **`backend/app/main.py`**: אפליקציית FastAPI + CORS ל־`http://localhost:5173` + ראוט יחיד.
  - **`backend/app/models.py`**: מודל `Transaction` (Pydantic) עם `date`, `business_name`, `amount`.
  - **`backend/app/data.py`**: `get_transactions_from_json()` שקורא את `backend/transactions.json` ומחזיר רשימת עסקאות.
  - **`backend/transactions.json`**: נתוני עסקאות ידועים (כרגע: YouTube Premium, Gemini AI, Cursor, Gym).
- **`scripts/generate-icons.ps1`**: סקריפט ליצירת אייקוני PNG ל־PWA (`192/512`, כולל maskable) אל `frontend/public/icons`.

## מה רץ כרגע
## Backend (FastAPI)
- **פורט**: `8010` (ב־Windows פורט 8000 נחסם אצלנו עם WinError 10013)
- **CORS**: מאושר כרגע רק ל־`http://localhost:5173`
- **Endpoints**
  - `GET /api/transactions`: מחזיר `list[Transaction]` מתוך `backend/transactions.json`.

## Frontend (Vite)
- **פורט**: `5173`
- **API Base**: קריאה יחסית ל־`/api/transactions` (ב־`frontend/src/main.js`)
- **Dev proxy**: `frontend/vite.config.js` מגדיר proxy ל־`/api` אל `http://localhost:8010`
- **Sync**: כפתור “Sync with MAX” מפעיל רענון (fetch מחדש) של הנתונים מה־Backend
- **PWA**: מוגדר `manifest.webmanifest` + אייקונים תחת `frontend/public/icons`.

## איך מריצים (כפי שמוגדר ב־README)
### Backend
מתוך `c:\WealthMax\backend`:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8010
```

### Frontend
מתוך `c:\WealthMax\frontend`:

```powershell
npm install
npm run dev
```

## מה לא קיים/לא הוגדר עדיין (על סמך הקבצים הקיימים)
- אין קונטיינריזציה (לא נמצא `Dockerfile`/`docker-compose`).
- אין פרויקט .NET (`.sln/.csproj` לא קיימים).
- אין `pyproject.toml` (ה־Backend כרגע מנוהל דרך `requirements.txt`).
- אין קבצי `.env` שנמצאו בשורש/תת־תיקיות (לפי דפוסים נפוצים).

