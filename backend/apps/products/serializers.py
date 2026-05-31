from django.utils.text import slugify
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
            "stock", "is_active",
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


class ProductWriteSerializer(serializers.ModelSerializer):
    """Serializer pour la création/modification par un fournisseur."""

    class Meta:
        model = Product
        fields = [
            "name", "description", "price", "stock", "unit",
            "category", "image_url", "is_active", "is_featured",
        ]

    def create(self, validated_data):
        name = validated_data["name"]
        base_slug = slugify(name)
        slug = base_slug
        counter = 1
        while Product.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        return Product.objects.create(slug=slug, **validated_data)

