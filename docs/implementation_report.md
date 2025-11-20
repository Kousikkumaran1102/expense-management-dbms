# Implementation Report — Expense Manager

Date: 2025-10-27

This document summarizes the features of the Expense Manager app and how they are implemented in the frontend, backend (Django), and database. It also includes how data flows from the UI to persistent storage, how authentication is handled in the current project, debugging steps, and recommended improvements.

---

## Summary of main features

- User registration (email/password + Google sign-in)
- User login
- Add transaction (amount, category, description, date)
- Fetch user transactions (list & analytics)
- Simple client-side charts/analytics
- CORS-enabled REST API for frontend consumption

---

## Project layout (key files)

- Frontend (React): `client/`
  - `client/src/pages/Register.js` — registration flow (Firebase auth + backend POST to save user)
  - `client/src/pages/Login.jsx` — login flow (calls backend login endpoint)
  - `client/src/pages/HomePage.jsx` — fetches transactions and posts new transactions
  - `client/src/firebase.js` — Firebase SDK config used for client auth
  - `client/src/components/TransactionChart.js` — charting component
  - `client/package.json` — has a `proxy` pointing at `http://localhost:8000/api/v1`

- Backend (Django): `expense_manager_backend/`
  - `expense_manager_backend/settings.py` — Django settings (DB config, CORS, REST Framework)
  - App `api/`:
    - `api/models.py` — `User` and `Transaction` models
    - `api/serializers.py` — DRF serializers for User and Transaction
    - `api/views.py` — view functions: `register_user`, `login_user`, `add_transaction`, `get_transactions_by_user`
    - `api/urls.py` — URL routes under `/api/v1/`
    - `api/migrations/0001_initial.py` — migration that created `users` and `transactions` tables

- DB artifacts
  - Default local DB file (if used): `expense_manager_backend/db.sqlite3` (present in repo)

---

## Frontend implementation (what it does & where)

1. User Registration (`client/src/pages/Register.js`)
   - Uses Firebase `createUserWithEmailAndPassword(auth, email, password)` to register with Firebase.
   - After successful Firebase registration, sends POST to `http://localhost:8000/api/v1/users/register` with `{ name, email, password }` to save the user in the backend DB.
   - For Google sign-in, it uses `signInWithPopup(auth, provider)` and then POSTs a register request to the backend (name, email, password set to `result.user.uid` as placeholder).
   - Note: The frontend does not currently save the backend's created user to localStorage after register; it only navigates to `/login`. That means the app will later rely on login to get a backend user object.

2. User Login (`client/src/pages/Login.jsx`)
   - For email/password login, calls backend POST `http://localhost:8000/api/v1/users/login` and expects a user object in response.
   - For Google login it uses Firebase `signInWithPopup` and then also calls backend login/register endpoints depending on the result.
   - On successful login the frontend stores a `user` object in `localStorage` — this is the object used by `HomePage`.

3. Home / Transactions (`client/src/pages/HomePage.jsx`)
   - On mount it reads `user` from `localStorage`. It expects `user.id` to exist.
   - Fetches transactions: GET `http://localhost:8000/api/v1/transactions/{user.id}`.
   - Add transaction: POST `http://localhost:8000/api/v1/transactions` with body `{ userId, amount, description, category, date }`.
   - The UI then appends the returned transaction to local state.

4. Firebase
   - Client Firebase config is in `client/src/firebase.js`.
   - Firebase is used only for authentication flows in the frontend (email/password & Google). The backend does not currently verify Firebase JWTs — it just persists the email/uid that the client sends.

---

## Backend (Django) implementation

### Models — `api/models.py`
- User
  - Fields: `id` (AutoField), `uid` (optional string for Firebase UID), `name`, `email` (unique), `password` (stored hashed), `created_at`, `updated_at`.
  - The `save()` method hashes password using Django's `make_password` if needed. `check_password` helper uses Django's `check_password`.
  - DB table name: `users`.

- Transaction
  - Fields: `id`, `user` (ForeignKey → `User`, cascade on delete), `amount` (float), `category` (string), `description` (string), `date` (date).
  - DB table name: `transactions`.

### Serializers — `api/serializers.py`
- `UserSerializer` — exposes `id, name, email, uid`.
- `UserRegistrationSerializer` — used for registration; create() uses `User.objects.create(...)` (the model saves and hashes the password).
- `TransactionSerializer` — fields `id, amount, category, description, date, user`. `create()` was hardened to accept either `request.user` or a `user` passed in validated data and will raise a ValidationError if user is unavailable.

### Views & Endpoints — `api/views.py`
- `POST /api/v1/users/register` → `register_user(request)`: checks if email exists, creates `User` with provided fields and returns serialized user. Password hashing is done by model `save()`.
- `POST /api/v1/users/login` → `login_user(request)`: supports Google login (via `uid`) and normal email/password login using `user.check_password`.
- `POST /api/v1/transactions` → `add_transaction(request)`: accepts `userId` in the body to find the `User` and create a `Transaction`.
- `GET /api/v1/transactions/<user_id>` → `get_transactions_by_user(request, user_id)`: returns a list of transactions for that user.

### Settings & DB — `expense_manager_backend/settings.py`
- REST Framework and `corsheaders` are enabled; `CORS_ALLOW_ALL_ORIGINS = True` for development.
- The repo contains a `db.sqlite3` and migrations under `api/migrations/0001_initial.py`.
- Current `settings.py` has been updated in the repo to default to SQLite unless `MYSQL_HOST` and related env vars are present — this makes the app safe for local development and avoids accidental MySQL failures.

---

## Database schema and behavior

- `users` table (columns): `id`, `uid`, `name`, `email`, `password`, `created_at`, `updated_at`.
- `transactions` table (columns): `id`, `user_id` (FK), `amount`, `category`, `description`, `date`.
- Migrations included: `api/migrations/0001_initial.py` created both tables.

Notes on persistence issues encountered
- From your logs, the frontend is often storing the user object locally (in localStorage) and sometimes not showing saved transaction rows from the backend — steps to verify below explain how to check whether the backend actually contains rows.

---

## Data flow (UI → backend → DB)

1. User registers with Firebase (client). Firebase returns credentials.
2. Client POSTs to backend `/api/v1/users/register` with name/email/password (or uid for Google). Backend creates a `User` record in its DB.
3. Client logs in (client calls backend login or uses Firebase + backend endpoint to ensure user exists). Backend returns `User` object which the client stores in `localStorage`.
4. When adding a transaction, client sends `userId` (from localStorage). Backend creates `Transaction` with FK to User. Client appends the resulting record to local state.

---

## How to verify persistence locally

1. Start Django server (from `expense_manager_backend` folder):

```powershell
# optional: activate venv
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

2. Test registering a user (curl / Postman / browser):

```powershell
# example using PowerShell curl alias
curl -Method POST -Uri "http://127.0.0.1:8000/api/v1/users/register" -Body (ConvertTo-Json @{name='Alice';email='alice@example.com';password='pass123'}) -ContentType 'application/json'
```

3. Check DB with a tiny script that prints `User` and `Transaction` tables (a `debug_db.py` file is present in the repo):

```powershell
cd expense_manager_backend
python debug_db.py
```

4. Confirm front-end calls the correct URL:
   - `client/src/pages/Register.js` posts to `http://localhost:8000/api/v1/users/register`.
   - `client/src/pages/HomePage.jsx` posts transactions to `http://localhost:8000/api/v1/transactions`.

5. If the frontend shows objects only locally:
   - Check backend logs for the POST request and response code (should be 201).
   - Confirm the frontend receives the created object and stores/uses it correctly (for example, after register the frontend navigates to `/login` and does not call `localStorage.setItem` with backend result).

---

## Known issues & suggestions (high priority)

1. Authentication trust model
   - Frontend uses Firebase for auth, but backend currently does not verify Firebase tokens. The client can claim any `uid` or email and the backend will accept it. To fix: verify Firebase ID tokens on the backend (use `firebase_admin` in Django or validate Firebase JWTs in a middleware) and map requests to `User` records by verified `uid`.

2. Register flow mismatch
   - After registering via Firebase, the frontend does not persist the returned backend user into `localStorage`. That can give the UI a user object without a backend-assigned `id`. Consider changing `Register` to store the backend user response (or auto-login after registration) so the client has `user.id` immediately.

3. Serializers & view patterns
   - Convert view logic to DRF `APIView` / `ViewSet` + serializer-based `create()` calls so you get automatic validation and clearer error messages. Currently views manually create models.

4. Transaction creation currently requires `userId` in request body. Consider relying on authentication (request.user) so the client only sends transaction details and the backend associates the correct user from a verified token.

5. CORS / security
   - `CORS_ALLOW_ALL_ORIGINS = True` is acceptable for development but must be tightened for production.

6. Database selection
   - `settings.py` now defaults to SQLite; if you want MySQL, set the `MYSQL_*` environment variables before running.

---

## Recommended next steps

- Short term (low risk)
  1. Update `Register` to store the backend response (user object) in `localStorage` immediately after successful backend create. This ensures the frontend uses the DB user id.
  2. Add simple server-side logging around `register_user` and `add_transaction` to print incoming payloads and errors.
  3. Use the included `debug_db.py` to inspect persisted rows quickly.

- Medium term
  1. Implement Firebase token verification in Django: add `firebase_admin` and a Django authentication backend / middleware that verifies bearer tokens and sets `request.user`.
  2. Convert view functions to DRF class-based views or viewsets and use the existing serializers for validation.
  3. Protect transaction endpoints so only authenticated users can create/read their data.

- Long term
  1. Add tests (unit tests for views and integration tests that hit the endpoints).
  2. Add CI checks for linting and tests.

---

## Where I looked (important repo files)

- `client/src/pages/Register.js`
- `client/src/pages/Login.jsx`
- `client/src/pages/HomePage.jsx`
- `client/src/firebase.js`
- `expense_manager_backend/expense_manager_backend/settings.py`
- `expense_manager_backend/api/models.py`
- `expense_manager_backend/api/serializers.py`
- `expense_manager_backend/api/views.py`
- `expense_manager_backend/api/urls.py`
- `expense_manager_backend/api/migrations/0001_initial.py`
- `expense_manager_backend/debug_db.py` (script added for quick DB inspection)

---

## Short checklist to confirm backend saving works

- [ ] Start Django (`python manage.py runserver`) and watch logs for POST to `/api/v1/users/register` → expect 201.
- [ ] Run `python debug_db.py` — new user should appear in `Users:` list.
- [ ] From frontend add a transaction and confirm backend logs show POST `/api/v1/transactions` and that `Transaction` count increases.

---

If you want, I can:
- Create a small PR that: (A) updates `Register.js` to persist the backend's user response into `localStorage` after registration, and (B) convert `add_transaction` to accept authenticated users instead of `userId` in the body (requires verifying Firebase tokens on the backend). Or I can implement one of the recommended changes above — tell me which and I will implement it.

