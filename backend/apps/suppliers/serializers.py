from django.utils.text import slugify
from rest_framework import serializers
from .models import SupplierProfile


class SupplierProfileSerializer(serializers.ModelSerializer):
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = SupplierProfile
        fields = [
            "id",
            "user_id",
            "company_name",
            "slug",
            "description",
            "logo_url",
            "website",
            "phone",
            "status",
            "subscription_end",
            "rejection_reason",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user_id",
            "slug",
            "status",
            "subscription_end",
            "rejection_reason",
            "is_active",
            "created_at",
            "updated_at",
        ]


class SupplierApplySerializer(serializers.ModelSerializer):
    """Serializer pour la demande d'adhésion initiale."""

    class Meta:
        model = SupplierProfile
        fields = ["company_name", "description", "logo_url", "website", "phone"]

    def create(self, validated_data):
        user_id = self.context["request"].user.id
        company_name = validated_data["company_name"]
        # Génère un slug unique
        base_slug = slugify(company_name)
        slug = base_slug
        counter = 1
        while SupplierProfile.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
        return SupplierProfile.objects.create(
            user_id=user_id,
            slug=slug,
            **validated_data,
        )


class AdminSupplierSerializer(serializers.ModelSerializer):
    """Serializer admin — tous les champs accessibles."""
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = SupplierProfile
        fields = "__all__"
