from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from .models import Student

STRONG_PASSWORD = 'Str0ng-Test-Pass-4821'


def make_student(username, roll, email):
    user = User.objects.create_user(
        username=username, password=STRONG_PASSWORD, email=email, role='student'
    )
    return Student.objects.create(
        user=user,
        roll_number=roll,
        full_name=username.title(),
        email=email,
        phone='9999999999',
        course='B.Tech CSE',
        semester=3,
    )


class StudentApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin1', password=STRONG_PASSWORD, role='admin'
        )
        self.alice = make_student('alice', 'R001', 'alice@example.com')
        self.bob = make_student('bob', 'R002', 'bob@example.com')
        self.payload = {
            'username': 'carol',
            'password': STRONG_PASSWORD,
            'roll_number': 'R003',
            'full_name': 'Carol',
            'email': 'carol@example.com',
            'phone': '8888888888',
            'course': 'B.Tech CSE',
            'semester': 2,
        }

    def test_anonymous_cannot_list_students(self):
        self.assertIn(self.client.get('/api/students/').status_code, (401, 403))

    def test_admin_sees_all_students(self):
        self.client.force_authenticate(self.admin)
        response = self.client.get('/api/students/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_student_sees_only_own_record(self):
        self.client.force_authenticate(self.alice.user)
        response = self.client.get('/api/students/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([s['roll_number'] for s in response.data], ['R001'])

    def test_student_cannot_create_update_or_delete(self):
        self.client.force_authenticate(self.alice.user)
        self.assertEqual(
            self.client.post('/api/students/create/', self.payload, format='json').status_code, 403
        )
        self.assertEqual(
            self.client.patch(
                f'/api/students/{self.bob.id}/update/', {'full_name': 'Hacked'}, format='json'
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.delete(f'/api/students/{self.bob.id}/delete/').status_code, 403
        )
        self.assertTrue(Student.objects.filter(id=self.bob.id).exists())

    def test_admin_can_create_student_with_login(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post('/api/students/create/', self.payload, format='json')
        self.assertEqual(response.status_code, 201)
        created = User.objects.get(username='carol')
        self.assertEqual(created.role, 'student')
        self.assertTrue(created.check_password(STRONG_PASSWORD))

    def test_create_without_credentials_is_400_not_500(self):
        self.client.force_authenticate(self.admin)
        payload = {k: v for k, v in self.payload.items() if k not in ('username', 'password')}
        response = self.client.post('/api/students/create/', payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('username', response.data)
        self.assertIn('password', response.data)

    def test_duplicate_username_rejected(self):
        self.client.force_authenticate(self.admin)
        self.payload['username'] = 'alice'
        response = self.client.post('/api/students/create/', self.payload, format='json')
        self.assertEqual(response.status_code, 400)
        self.assertIn('username', response.data)

    def test_admin_can_update_student(self):
        self.client.force_authenticate(self.admin)
        response = self.client.patch(
            f'/api/students/{self.alice.id}/update/', {'semester': 5}, format='json'
        )
        self.assertEqual(response.status_code, 200)
        self.alice.refresh_from_db()
        self.assertEqual(self.alice.semester, 5)

    def test_delete_student_also_deletes_login_account(self):
        self.client.force_authenticate(self.admin)
        response = self.client.delete(f'/api/students/{self.alice.id}/delete/')
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Student.objects.filter(id=self.alice.id).exists())
        self.assertFalse(User.objects.filter(username='alice').exists())
