import datetime

from django.test import TestCase
from rest_framework.test import APIClient

from academics.models import Subject
from accounts.models import User
from students.models import Student
from .models import Attendance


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


class AttendanceApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin1', password='Str0ng-Test-Pass-4821', role='admin'
        )
        self.alice = make_student('alice', 'R001')
        self.bob = make_student('bob', 'R002')
        subject = Subject.objects.create(name='Maths', code='MA101', course='B.Tech CSE', semester=1)
        today = datetime.date(2026, 11, 20)
        Attendance.objects.create(student=self.alice, subject=subject, date=today, status='present')
        Attendance.objects.create(student=self.bob, subject=subject, date=today, status='absent')

    def test_anonymous_blocked(self):
        self.assertIn(self.client.get('/api/attendance/').status_code, (401, 403))

    def test_student_sees_only_own_attendance(self):
        self.client.force_authenticate(self.alice.user)
        response = self.client.get('/api/attendance/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['status'], 'present')
        self.assertEqual(response.data[0]['subject_code'], 'MA101')

    def test_admin_sees_all_attendance(self):
        self.client.force_authenticate(self.admin)
        self.assertEqual(len(self.client.get('/api/attendance/').data), 2)
