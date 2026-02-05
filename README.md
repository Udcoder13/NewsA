# News Aggregator & Interactive Community

A full-stack AI-powered news portal with a Django REST backend, React frontend, comment CRUD, NewsAPI integration, data visualization dashboard, and Gemini-powered weekly summaries.

## Tech Stack

- **Backend:** Python, Django, Django REST Framework
- **Database:** PostgreSQL
- **Frontend:** React (Vite), Tailwind CSS, Chart.js
- **Authentication:** JWT (SimpleJWT)
- **APIs:** NewsAPI.org, Google Gemini API

## Project Structure

```
NewsAggregator/
├── backend/                 # Django project
│   ├── newsaggregator/      # Project settings
│   ├── newsapp/             # Main app (models, views, APIs)
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/                # React (Vite) app
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
└── README.md
```

## Local Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL (or use SQLite for quick local run)

### Backend

1. **Create and activate a virtual environment:**

   ```bash
   cd backend
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```

2. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

3. **Environment variables:**

   Copy `backend/.env.example` to `backend/.env` and fill in values. For local dev with SQLite you can leave `DATABASE_URL` unset (defaults to SQLite).

   ```env
   SECRET_KEY=your-secret-key
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1
   DATABASE_URL=sqlite:///db.sqlite3
   NEWS_API_KEY=your-newsapi-key
   GEMINI_API_KEY=your-gemini-api-key
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

4. **Database migrations:**

   ```bash
   python manage.py migrate
   ```

5. **Run the server:**

   ```bash
   python manage.py runserver
   ```

   API base: `http://127.0.0.1:8000`

### Frontend

1. **Install dependencies:**

   ```bash
   cd frontend
   npm install
   ```

2. **Environment:**

   Copy `frontend/.env.example` to `frontend/.env` and set the backend URL:

   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

3. **Run the dev server:**

   ```bash
   npm run dev
   ```

   App: `http://localhost:5173`

## Environment Variable Templates

### Backend (`.env` in `backend/`)

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | Set to `True` for development |
| `ALLOWED_HOSTS` | Comma-separated hosts |
| `DATABASE_URL` | PostgreSQL URL  or `sqlite:///db.sqlite3` |
| `NEWS_API_KEY` | API key from [NewsAPI.org](https://newsapi.org/) |
| `GEMINI_API_KEY` | API key from [Google AI Studio](https://makersuite.google.com/app/apikey) |
| `CORS_ALLOWED_ORIGINS` | Frontend origins, e.g. `http://localhost:5173` |

### Frontend (`.env` in `frontend/`)

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend base URL (e.g. `http://127.0.0.1:8000`) |

## API Endpoints

- `POST /api/token/` – Obtain JWT (username, password)
- `POST /api/token/refresh/` – Refresh JWT
- `POST /api/register/` – Register user
- `GET /api/news/` – List news posts
- `GET /api/news/<id>/` – News post detail
- `POST /api/news/fetch/` – Fetch news from NewsAPI and store
- `GET /api/comments/?news_post=<id>` – List comments (optional filter)
- `POST /api/comments/` – Create comment (auth)
- `GET/PUT/DELETE /api/comments/<id>/` – Retrieve/update/delete comment (owner only for write)
- `GET /api/dashboard/stats/` – Dashboard stats (counts, by category, comment trend)
- `GET /api/weekly-summary/` – AI weekly summary (Gemini)

## Testing Steps

### CRUD (Comments)

1. Register and log in.
2. Open a news post (fetch news first if the list is empty).
3. **Create:** Submit a comment in the form.
4. **Read:** Confirm your comment and others appear.
5. **Update:** As the comment owner, click Edit, change text, Save.
6. **Delete:** As the comment owner, click Delete and confirm. Only the owner should see Edit/Delete.

### Dashboard

1. Ensure there are news articles and some comments.
2. Go to **Dashboard**.
3. Check: Total news, total comments, engagement rate.
4. Check: Bar and pie charts for articles by category.
5. Check: Line chart for comments over time.

### AI Weekly Summary

1. Ensure `GEMINI_API_KEY` is set in the backend `.env`.
2. Fetch news so there are recent articles.
3. Go to **Weekly Summary**.
4. Confirm a short AI summary appears (or an error if the key is missing).
5. Use **Refresh** to regenerate (respects short-term cache).

### News Fetch

1. Set `NEWS_API_KEY` in the backend `.env`.
2. On the **Home** (News Feed) page, click **Fetch News**.
3. Confirm new articles appear and duplicates are not added on repeated fetch.

## Database (Supabase / PostgreSQL)

For production or Supabase:

1. Create a project on [Supabase](https://supabase.com/) and get the connection string.
2. Set `DATABASE_URL` in `backend/.env`, e.g.:

   ```env
   DATABASE_URL=postgres://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
   ```

3. Run migrations: `python manage.py migrate`

## License

MIT.
