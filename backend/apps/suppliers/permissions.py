from datetime import date
from rest_framework.permissions import BasePermission


class IsApprovedSupplier(BasePermission):
    """Autorise uniquement les fournisseurs avec statut 'approved' et abonnement actif."""

    message = "Accès réservé aux fournisseurs approuvés avec abonnement actif."

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        # L'objet SupplierProfile est attaché par la view via get_supplier_or_403
        supplier = getattr(request, "supplier", None)
        if supplier is None:
            from apps.suppliers.models import SupplierProfile
            try:
                supplier = SupplierProfile.objects.get(user_id=request.user.id)
                request.supplier = supplier
            except SupplierProfile.DoesNotExist:
                return False
        return supplier.is_active


class IsAdmin(BasePermission):
    """Autorise uniquement les users avec role='service_role' dans le JWT Supabase."""

    message = "Accès réservé aux administrateurs."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (
                getattr(request.user, "app_role", "") == "admin"
                or getattr(request.user, "role", "") == "service_role"
            )
        )
