from django.test import TestCase
from rest_framework.test import APIClient

from .models import User


class AuthApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='admin1', password='Adm1n-Pass-9137', role='admin'
        )

    def test_login_success_returns_role(self):
        response = self.client.post(
            '/api/auth/login/', {'username': 'admin1', 'password': 'Adm1n-Pass-9137'}, format='json'
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['role'], 'admin')

    def test_login_wrong_password(self):
        response = self.client.post(
            '/api/auth/login/', {'username': 'admin1', 'password': 'nope'}, format='json'
        )
        self.assertEqual(response.status_code, 401)

    def test_login_missing_fields(self):
        response = self.client.post('/api/auth/login/', {}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_me_requires_login(self):
        self.assertIn(self.client.get('/api/auth/me/').status_code, (401, 403))

    def test_me_returns_current_user(self):
        self.client.force_authenticate(self.user)
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['username'], 'admin1')

    def test_logout_works_without_session(self):
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, 200)
