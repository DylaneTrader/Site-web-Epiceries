from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .filters import ProductFilter
from .models import Category, Product
from .serializers import CategorySerializer, ProductDetailSerializer, ProductListSerializer, ProductWriteSerializer

CACHE_TTL = 60 * 5  # 5 minutes


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    @method_decorator(cache_page(CACHE_TTL))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)


class ProductViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.AllowAny]
    filterset_class = ProductFilter
    search_fields = ["name", "description", "category__name"]
    ordering_fields = ["price", "created_at", "name"]
    ordering = ["-created_at"]
    lookup_field = "slug"

    def get_queryset(self):
        # Si supplier_me=1, retourner uniquement les produits du fournisseur connecté
        if self.request.query_params.get("supplier_me") == "1" and self.request.user.is_authenticated:
            from apps.suppliers.models import SupplierProfile
            try:
                supplier = SupplierProfile.objects.get(user_id=self.request.user.id)
                return Product.objects.filter(supplier=supplier).select_related("category")
            except SupplierProfile.DoesNotExist:
                return Product.objects.none()
        return Product.objects.filter(is_active=True).select_related("category")

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            from apps.suppliers.permissions import IsApprovedSupplier
            return [permissions.IsAuthenticated(), IsApprovedSupplier()]
        return [permissions.AllowAny()]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer

    def perform_create(self, serializer):
        from apps.suppliers.models import SupplierProfile
        supplier = SupplierProfile.objects.get(user_id=self.request.user.id)
        serializer.save(supplier=supplier)

    @method_decorator(cache_page(CACHE_TTL))
    def list(self, request, *args, **kwargs):
        # Ne pas cacher si supplier_me
        if request.query_params.get("supplier_me"):
            from rest_framework.response import Response
            qs = self.filter_queryset(self.get_queryset())
            page = self.paginate_queryset(qs)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                return self.get_paginated_response(serializer.data)
            serializer = self.get_serializer(qs, many=True)
            return Response(serializer.data)
        return super().list(request, *args, **kwargs)

    @action(detail=False, methods=["get"], url_path="featured")
    @method_decorator(cache_page(CACHE_TTL))
    def featured(self, request):
        qs = Product.objects.filter(is_active=True, is_featured=True).select_related("category")[:12]
        serializer = ProductListSerializer(qs, many=True)
        return Response(serializer.data)
