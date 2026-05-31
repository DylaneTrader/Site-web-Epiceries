"""
Seed script — crée des catégories et produits de démonstration.
Usage: python manage.py shell < apps/products/seed.py
"""
import os
import django

# Setup Django si exécuté directement
if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "epices.settings.development")
    django.setup()

from apps.products.models import Category, Product

# ─── Catégories ───────────────────────────────────────────────────────────────
CATEGORIES = [
    {"name": "Épices & Herbes", "slug": "epices-herbes", "order": 1,
     "description": "Poivres, cannelle, curcuma, cumin et bien plus."},
    {"name": "Huiles & Sauces", "slug": "huiles-sauces", "order": 2,
     "description": "Huiles végétales, sauces pimentées et condiments."},
    {"name": "Céréales & Légumineuses", "slug": "cereales-legumineuses", "order": 3,
     "description": "Riz, mil, haricots, lentilles et sorgho."},
    {"name": "Fruits Secs & Graines", "slug": "fruits-secs-graines", "order": 4,
     "description": "Noix de cajou, arachides, dattes et noix de coco."},
]

# ─── Produits démo ────────────────────────────────────────────────────────────
PRODUCTS = [
    # Épices
    {"name": "Poivre noir de Madagascar", "slug": "poivre-noir-madagascar",
     "category_slug": "epices-herbes", "price": 2500, "stock": 150, "unit": "100g",
     "is_featured": True, "description": "Poivre noir entier, récoltée à la main. Saveur intense."},
    {"name": "Curcuma en poudre", "slug": "curcuma-poudre",
     "category_slug": "epices-herbes", "price": 1800, "stock": 200, "unit": "100g",
     "description": "Curcuma pur, riche en curcumine. Idéal pour vos plats."},
    {"name": "Cannelle de Ceylan", "slug": "cannelle-ceylan",
     "category_slug": "epices-herbes", "price": 3200, "stock": 80, "unit": "50g",
     "is_featured": True, "description": "Cannelle vraie, douce et parfumée."},
    {"name": "Mélange épices yassa", "slug": "melange-epices-yassa",
     "category_slug": "epices-herbes", "price": 2200, "stock": 120, "unit": "100g",
     "description": "Mélange prêt à l'emploi pour le poulet yassa traditionnel."},
    # Huiles
    {"name": "Huile de palme rouge", "slug": "huile-palme-rouge",
     "category_slug": "huiles-sauces", "price": 4500, "stock": 60, "unit": "1L",
     "is_featured": True, "description": "Huile de palme rouge non raffinée, riche en bêta-carotène."},
    {"name": "Sauce piment habanero", "slug": "sauce-piment-habanero",
     "category_slug": "huiles-sauces", "price": 1500, "stock": 100, "unit": "200ml",
     "description": "Sauce piment maison, très forte. Pour les amateurs de sensations."},
    # Céréales
    {"name": "Riz brisé parfumé", "slug": "riz-brise-parfume",
     "category_slug": "cereales-legumineuses", "price": 8000, "stock": 50, "unit": "5kg",
     "is_featured": True, "description": "Riz brisé de qualité supérieure, idéal pour le thieboudienne."},
    {"name": "Mil décortiqué", "slug": "mil-decorique",
     "category_slug": "cereales-legumineuses", "price": 3500, "stock": 80, "unit": "2kg",
     "description": "Mil blanc décortiqué, parfait pour le couscous et le degué."},
    # Fruits secs
    {"name": "Noix de cajou brutes", "slug": "noix-cajou-brutes",
     "category_slug": "fruits-secs-graines", "price": 6000, "stock": 40, "unit": "500g",
     "is_featured": True, "description": "Noix de cajou W320, grillées à sec sans sel ajouté."},
    {"name": "Arachides décortiquées", "slug": "arachides-decortiquees",
     "category_slug": "fruits-secs-graines", "price": 2000, "stock": 200, "unit": "500g",
     "description": "Arachides crues, idéales pour la pâte d'arachide ou le mafe."},
]


def run():
    created_cats = 0
    for cat_data in CATEGORIES:
        _, created = Category.objects.get_or_create(
            slug=cat_data["slug"], defaults=cat_data
        )
        if created:
            created_cats += 1
    print(f"Catégories : {created_cats} créées / {len(CATEGORIES)} total")

    created_prods = 0
    for p in PRODUCTS:
        cat_slug = p.pop("category_slug")
        try:
            category = Category.objects.get(slug=cat_slug)
        except Category.DoesNotExist:
            print(f"  Catégorie introuvable : {cat_slug}")
            continue
        _, created = Product.objects.get_or_create(
            slug=p["slug"], defaults={"category": category, **p}
        )
        if created:
            created_prods += 1
    print(f"Produits : {created_prods} créés / {len(PRODUCTS)} total")


run()
