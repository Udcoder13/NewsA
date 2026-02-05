from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Only the comment owner can edit or delete. Others can read.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user
