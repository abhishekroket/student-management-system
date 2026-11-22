from rest_framework import generics

from accounts.permissions import is_admin_role
from .models import Marks, Subject
from .serializers import MarksSerializer, SubjectSerializer


class SubjectListAPIView(generics.ListAPIView):
    queryset = Subject.objects.order_by('semester', 'code')
    serializer_class = SubjectSerializer


class MarksListAPIView(generics.ListAPIView):
    """Admins see all marks; a student sees only their own."""

    serializer_class = MarksSerializer

    def get_queryset(self):
        queryset = Marks.objects.select_related('student', 'subject').order_by(
            'student__roll_number', 'subject__code'
        )

        if is_admin_role(self.request.user):
            return queryset

        return queryset.filter(student__user=self.request.user)
