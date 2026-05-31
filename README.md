# Épices & Store 🌿

Site d'épicerie en ligne — Django + Next.js + Supabase + GSAP.

## Stack

| Couche | Technologie |
|--------|-------------|
| Backend | Django 5 + Django REST Framework |
| Base de données | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT validé côté Django) |
| Stockage images | Supabase Storage |
| Cache / Panier | Redis (via django-redis) |
| Frontend | Next.js 14 (App Router, SSR/ISR) |
| Style | Tailwind CSS |
| Animations | GSAP 3 (core, ScrollTrigger, Flip, Draggable) |
| État client | Zustand |

## Architecture

```
epices-store/
├── backend/                 # Django API
│   ├── apps/
│   │   ├── products/        # Catalogue (modèles, serializers, filtres, vues)
│   │   ├── cart/            # Panier Redis (sans modèle DB)
│   │   ├── orders/          # Commandes
│   │   └── users/           # Auth Supabase JWT
│   └── epices/              # Settings (base / dev / prod)
└── frontend/                # Next.js App
    └── src/
        ├── app/             # Routes (/, /products, /products/[slug], /cart)
        ├── components/
        │   ├── layout/      # Header (badge GSAP)
        │   ├── products/    # ProductCard, ProductGrid, AddToCartButton
        │   ├── cart/        # CartDrawer
        │   └── ui/          # HeroBanner (parallax), CategorySection (ScrollTrigger)
        ├── lib/
        │   ├── api.ts       # Client Axios vers Django
        │   ├── gsap-plugins.ts  # Enregistrement centralisé des plugins
        │   └── supabase/    # client.ts + server.ts
        ├── store/
        │   └── cartStore.ts # Zustand — panier synchronisé avec Redis
        └── types/           # Types TypeScript partagés
```

## Démarrage rapide

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
cp .env.example .env     # remplir les variables
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # remplir les variables
npm run dev
```

## Animations GSAP

| Composant | Plugin | Effet |
|-----------|--------|-------|
| `HeroBanner` | `ScrollTrigger` | Parallaxe fond + entrée headline (timeline) |
| `CategorySection` | `ScrollTrigger` | Révélation au scroll (stagger) |
| `ProductCard` | core | Fade-up au montage (stagger via index), hover lift |
| `ProductCard` | `Flip` | Image produit "vole" vers l'icône panier |
| `CartDrawer` | timeline | Slide-in drawer + items stagger |
| `Header` | core | Badge panier bounce à chaque ajout |
| `AddToCartButton` | timeline | Punch scale + elastic rebound |

## Variables d'environnement

### Backend (`backend/.env`)
```
DJANGO_SECRET_KEY=...
SUPABASE_URL=https://<ref>.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DATABASE_URL=postgresql://...
REDIS_URL=redis://localhost:6379/0
```

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```
