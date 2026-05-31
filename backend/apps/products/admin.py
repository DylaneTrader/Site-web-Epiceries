from django.contrib import admin
from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "order"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "stock", "is_active", "is_featured"]
    list_filter = ["category", "is_active", "is_featured"]
    list_editable = ["is_active", "is_featured", "price", "stock"]
    search_fields = ["name", "description"]
    prepopulated_fields = {"slug": ("name",)}
