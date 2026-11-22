#!/usr/bin/env bash
# Render already runs "pip install -r requirements.txt" before this script.
set -o errexit

python manage.py collectstatic --noinput