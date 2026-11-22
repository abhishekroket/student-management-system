# Student Management System

Django REST Framework API (`backend/`) + React/Vite frontend (`frontend/`).
Two roles: **admin** (full access) and **student** (read-only, own data only).

## Run locally

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate            # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt

# DEBUG=True enables local SQLite (no PostgreSQL needed)
set DEBUG=True                   # PowerShell: $env:DEBUG="True"   (macOS/Linux: export DEBUG=True)

python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
After creating a superuser, open `http://localhost:8000/admin/`, edit that user and
set **Role = admin**. The API checks the `role` field, not `is_staff`.

### Frontend
```bash
cd frontend
npm install
npm run dev                      # http://localhost:5173, talks to http://localhost:8000
```
Set `VITE_API_URL` (see `frontend/.env.example`) to point at a different API.

## Tests
```bash
cd backend
set DEBUG=True                   # PowerShell: $env:DEBUG="True"
python manage.py test
```

## Access rules

| Endpoint | Anonymous | Student | Admin |
|---|---|---|---|
| `POST /api/auth/login/`, `GET /api/auth/csrf/`, `POST /api/auth/logout/` | yes | yes | yes |
| `GET /api/auth/me/` | no | yes | yes |
| `GET /api/students/` | no | own record | all |
| `POST /api/students/create/`, `PATCH .../<id>/update/`, `DELETE .../<id>/delete/` | no | no | yes |
| `GET /api/subjects/` | no | yes | yes |
| `GET /api/subjects/marks/`, `GET /api/attendance/` | no | own records | all |

## Production (Render)

Backend environment variables: `SECRET_KEY`, `DATABASE_URL`, `DEBUG=False`
(optionally `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` for extra domains).
Build command: `./build.sh` (installs requirements, runs collectstatic and migrate).

To create or repair an admin account on the server:
```bash
NEW_USERNAME=youradmin NEW_PASSWORD='a-strong-password' python manage.py create_deploy_user
```
