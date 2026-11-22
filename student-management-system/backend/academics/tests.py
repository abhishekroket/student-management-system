from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from students.models import Student
from .models import Marks, Subject


def make_student(username, roll):
    user = User.objects.create_user(
        username=username, password='Str0ng-Test-Pass-4821', role='student'
    )
    return Student.objects.create(
        user=user,
        roll_number=roll,
        full_name=username.title(),
        email=f'{username}@example.com',
        phone='9999999999',
        course='B.Tech CSE',
        semester=1,
    )


class AcademicsApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin1', password='Str0ng-Test-Pass-4821', role='admin'
        )
        self.alice = make_student('alice', 'R001')
        self.bob = make_student('bob', 'R002')
        self.subject = Subject.objects.create(
            name='Maths', code='MA101', course='B.Tech CSE', semester=1
        )
        Marks.objects.create(
            student=self.alice, subject=self.subject, internal_marks=30, external_marks=55, semester=1
        )
        Marks.objects.create(
            student=self.bob, subject=self.subject, internal_marks=10, external_marks=20, semester=1
        )

    def test_anonymous_blocked(self):
        for url in ('/api/subjects/', '/api/subjects/marks/'):
            self.assertIn(self.client.get(url).status_code, (401, 403))

    def test_student_sees_only_own_marks(self):
        self.client.force_authenticate(self.alice.user)
        response = self.client.get('/api/subjects/marks/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['student_name'], 'Alice')
        self.assertEqual(response.data[0]['grade'], 'A')

    def test_admin_sees_all_marks(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(len(self.client.get('/api/subjects/marks/').data), 2)

    def test_subjects_visible_to_logged_in_student(self):
        self.client.force_authenticate(self.alice.user)
        response = self.client.get('/api/subjects/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
