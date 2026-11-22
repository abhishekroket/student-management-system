from django.db import transaction
from rest_framework import generics

from accounts.permissions import IsAdminRole, is_admin_role
from .models import Student
from .serializers import StudentSerializer


class StudentListAPIView(generics.ListAPIView):
    """Admins see every student; a student sees only their own record."""

    serializer_class = StudentSerializer

    def get_queryset(self):
        queryset = Student.objects.select_related('user').order_by('roll_number')

        if is_admin_role(self.request.user):
            return queryset

        return queryset.filter(user=self.request.user)


class StudentCreateAPIView(generics.CreateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAdminRole]


class StudentUpdateAPIView(generics.UpdateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAdminRole]


class StudentDeleteAPIView(generics.DestroyAPIView):
    queryset = Student.objects.select_related('user')
    serializer_class = StudentSerializer
    permission_classes = [IsAdminRole]

    def perform_destroy(self, instance):
        user = instance.user

        with transaction.atomic():
            instance.delete()

            # Also remove the student's login so the account can't be used and
            # the username is free again. Never delete a staff/superuser account.
            if not (user.is_staff or user.is_superuser):
                user.delete()
