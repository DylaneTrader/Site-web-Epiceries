from datetime import date, timedelta

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import SupplierProfile
from .permissions import IsAdmin, IsApprovedSupplier
from .serializers import (
    AdminSupplierSerializer,
    SupplierApplySerializer,
    SupplierProfileSerializer,
)


# ── Supplier self-service ─────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def apply(request):
    """Déposer une demande d'adhésion fournisseur."""
    if SupplierProfile.objects.filter(user_id=request.user.id).exists():
        return Response(
            {"detail": "Vous avez déjà déposé une demande."},
            status=status.HTTP_409_CONFLICT,
        )
    serializer = SupplierApplySerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    supplier = serializer.save()
    return Response(SupplierProfileSerializer(supplier).data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def my_profile(request):
    """Lire ou mettre à jour son profil fournisseur."""
    supplier = get_object_or_404(SupplierProfile, user_id=request.user.id)
    if request.method == "GET":
        return Response(SupplierProfileSerializer(supplier).data)
    serializer = SupplierProfileSerializer(supplier, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(SupplierProfileSerializer(supplier).data)


# ── Admin ─────────────────────────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([IsAdmin])
def admin_list(request):
    """Lister toutes les demandes (filtrable par ?status=pending)."""
    qs = SupplierProfile.objects.all()
    status_filter = request.query_params.get("status")
    if status_filter:
        qs = qs.filter(status=status_filter)
    return Response(AdminSupplierSerializer(qs, many=True).data)


@api_view(["POST"])
@permission_classes([IsAdmin])
def admin_approve(request, pk):
    """Approuver un fournisseur + activer un abonnement de 30 jours (MVP)."""
    supplier = get_object_or_404(SupplierProfile, pk=pk)
    supplier.status = SupplierProfile.Status.APPROVED
    supplier.subscription_end = date.today() + timedelta(days=30)
    supplier.rejection_reason = ""
    supplier.save()
    return Response(AdminSupplierSerializer(supplier).data)


@api_view(["POST"])
@permission_classes([IsAdmin])
def admin_reject(request, pk):
    """Rejeter une demande avec un motif optionnel."""
    supplier = get_object_or_404(SupplierProfile, pk=pk)
    supplier.status = SupplierProfile.Status.REJECTED
    supplier.rejection_reason = request.data.get("reason", "")
    supplier.save()
    return Response(AdminSupplierSerializer(supplier).data)


@api_view(["POST"])
@permission_classes([IsAdmin])
def admin_suspend(request, pk):
    """Suspendre un fournisseur approuvé."""
    supplier = get_object_or_404(SupplierProfile, pk=pk)
    supplier.status = SupplierProfile.Status.SUSPENDED
    supplier.save()
    return Response(AdminSupplierSerializer(supplier).data)
