import uuid
from django.db import models


class SupplierProfile(models.Model):
    """Profil étendu d'un fournisseur (lié à un utilisateur Supabase Auth)."""

    class Status(models.TextChoices):
        PENDING = "pending", "En attente"
        APPROVED = "approved", "Approuvé"
        REJECTED = "rejected", "Rejeté"
        SUSPENDED = "suspended", "Suspendu"

    # Supabase Auth user UUID — not a Django FK (auth handled by Supabase)
    user_id = models.UUIDField(unique=True, db_index=True)
    company_name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, max_length=220)
    description = models.TextField(blank=True)
    logo_url = models.URLField(blank=True)
    website = models.URLField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING
    )
    # Abonnement payant — null = pas encore abonné
    subscription_end = models.DateField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["user_id"]),
        ]

    def __str__(self):
        return self.company_name

    @property
    def is_active(self):
        """Fournisseur approuvé avec abonnement valide."""
        from datetime import date
        return (
            self.status == self.Status.APPROVED
            and self.subscription_end is not None
            and self.subscription_end >= date.today()
        )
