from rest_framework import generics

from accounts.permissions import is_admin_role
from .models import Attendance
from .serializers import AttendanceSerializer


class AttendanceListAPIView(generics.ListAPIView):
    """Admins see all attendance; a student sees only their own."""

    serializer_class = AttendanceSerializer

    def get_queryset(self):
        queryset = Attendance.objects.select_related('student', 'subject').order_by(
            '-date', 'student__roll_number'
        )

        if is_admin_role(self.request.user):
            return queryset

        return queryset.filter(student__user=self.request.user)
