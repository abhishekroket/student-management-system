from rest_framework.permissions import BasePermission


def is_admin_role(user):
    """True for an authenticated user whose `role` field is 'admin'."""
    return bool(user and user.is_authenticated and user.role == 'admin')


class IsAdminRole(BasePermission):
    """Allow access only to users with role == 'admin' (not just is_staff)."""

    message = 'Only admin users can perform this action.'

    def has_permission(self, request, view):
        return is_admin_role(request.user)
