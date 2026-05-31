from rest_framework import serializers
from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "image_url", "order"]


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product list/grid views."""
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "price", "unit",
            "image_url", "in_stock", "is_featured", "category_name",
        ]


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for single product page."""
    category = CategorySerializer(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "description", "price", "unit",
            "stock", "image_url", "is_active", "is_featured",
            "category", "created_at",
        ]
