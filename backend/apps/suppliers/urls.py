from django.urls import path
from . import views

urlpatterns = [
    # Self-service
    path("apply/", views.apply, name="supplier-apply"),
    path("me/", views.my_profile, name="supplier-me"),
    # Admin
    path("admin/", views.admin_list, name="supplier-admin-list"),
    path("admin/<int:pk>/approve/", views.admin_approve, name="supplier-admin-approve"),
    path("admin/<int:pk>/reject/", views.admin_reject, name="supplier-admin-reject"),
    path("admin/<int:pk>/suspend/", views.admin_suspend, name="supplier-admin-suspend"),
]
