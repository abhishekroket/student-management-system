"""
Django settings for the Student Management System API.

Configuration comes from environment variables (see .env.example):
    SECRET_KEY            required when DEBUG is False
    DEBUG                 "True" for local development, anything else = production
    DATABASE_URL          PostgreSQL URL (required in production; optional locally)
    ALLOWED_HOSTS         extra comma-separated hosts
    CORS_ALLOWED_ORIGINS  extra comma-separated frontend origins
"""

import os
from pathlib import Path

import dj_database_url

BASE_DIR = Path(__file__).resolve().parent.parent


def env_list(name, default=()):
    """Return `default` plus any comma-separated values found in env var `name`."""
    extra = [item.strip() for item in os.environ.get(name, '').split(',') if item.strip()]
    return list(default) + extra


# SECURITY WARNING: don't run with debug turned on in production!
# Defaults to False so a missing env var can never expose debug pages.
DEBUG = os.environ.get('DEBUG', 'False').lower() == 'true'

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get('SECRET_KEY')
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = 'django-insecure-local-development-key-do-not-use-in-production'
    else:
        raise RuntimeError('SECRET_KEY environment variable is required when DEBUG is False.')

ALLOWED_HOSTS = env_list('ALLOWED_HOSTS', [
    'localhost',
    '127.0.0.1',
    'student-management-system-api-1hsh.onrender.com',
])

# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    'rest_framework',
    'corsheaders',

    'accounts',
    'students',
    'attendance',
    'academics',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'


# Database
# PostgreSQL in production (DATABASE_URL). SQLite is allowed only for local
# development, i.e. when DEBUG=True and DATABASE_URL is not set.

if os.environ.get('DATABASE_URL'):
    DATABASES = {
        'default': dj_database_url.config(
            conn_max_age=600,
            conn_health_checks=True,
        )
    }
elif DEBUG:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }
else:
    raise RuntimeError('DATABASE_URL is required. Configure PostgreSQL.')


# Password validation

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]


# Internationalization

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# Static files (served by WhiteNoise)

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STORAGES = {
    'default': {'BACKEND': 'django.core.files.storage.FileSystemStorage'},
    'staticfiles': {'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage'},
}


# Email

EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'


# Django REST Framework
# Every endpoint requires login by default. Views that must be public
# (csrf, login, logout) say so explicitly with AllowAny.

REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
    ],
}

AUTH_USER_MODEL = 'accounts.User'


# CORS / CSRF (frontend lives on a different origin)

FRONTEND_ORIGINS = env_list('CORS_ALLOWED_ORIGINS', [
    'https://student-management-system-pbql.onrender.com',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
])

CORS_ALLOWED_ORIGINS = FRONTEND_ORIGINS
CORS_ALLOW_CREDENTIALS = True
CSRF_TRUSTED_ORIGINS = FRONTEND_ORIGINS


# Cookies
# Production: frontend and API are on different sites, so cookies must be
# SameSite=None + Secure. Local development runs on plain http, where
# localhost:5173 -> localhost:8000 is same-site, so Lax works without HTTPS.

SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_SAMESITE = 'Lax' if DEBUG else 'None'
CSRF_COOKIE_SAMESITE = 'Lax' if DEBUG else 'None'

# Render runs Django behind a proxy, so tell Django requests are HTTPS
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
