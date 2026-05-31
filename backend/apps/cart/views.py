"""
Cart stored in Redis — no DB table needed.
Key pattern: cart:<user_id>  (authenticated)  
             cart:anon:<session_key>  (anonymous)
TTL: 7 days
"""
import json
from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

CART_TTL = 60 * 60 * 24 * 7  # 7 days


def _cart_key(request) -> str:
    if request.user and request.user.is_authenticated:
        return f"cart:{request.user.id}"
    return f"cart:anon:{request.session.session_key or 'nosession'}"


def _get_cart(request) -> dict:
    raw = cache.get(_cart_key(request))
    return json.loads(raw) if raw else {"items": {}, "total": "0.00"}


def _save_cart(request, cart: dict):
    cache.set(_cart_key(request), json.dumps(cart), CART_TTL)


def _recalculate(cart: dict) -> dict:
    total = sum(
        float(item["price"]) * item["quantity"]
        for item in cart["items"].values()
    )
    cart["total"] = f"{total:.2f}"
    return cart


@api_view(["GET"])
@permission_classes([AllowAny])
def cart_detail(request):
    return Response(_get_cart(request))


@api_view(["POST"])
@permission_classes([AllowAny])
def cart_add(request):
    """
    Body: { product_id, name, price, image_url, quantity }
    """
    data = request.data
    product_id = str(data.get("product_id", ""))
    quantity = int(data.get("quantity", 1))

    if not product_id or quantity < 1:
        return Response(
            {"detail": "product_id et quantity requis."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart = _get_cart(request)
    if product_id in cart["items"]:
        cart["items"][product_id]["quantity"] += quantity
    else:
        cart["items"][product_id] = {
            "product_id": product_id,
            "name": data.get("name", ""),
            "price": str(data.get("price", "0")),
            "image_url": data.get("image_url", ""),
            "quantity": quantity,
        }

    cart = _recalculate(cart)
    _save_cart(request, cart)
    return Response(cart, status=status.HTTP_200_OK)


@api_view(["PATCH"])
@permission_classes([AllowAny])
def cart_update(request, product_id: str):
    """Body: { quantity }"""
    quantity = int(request.data.get("quantity", 1))
    cart = _get_cart(request)

    if product_id not in cart["items"]:
        return Response({"detail": "Produit non trouvé dans le panier."}, status=404)

    if quantity <= 0:
        del cart["items"][product_id]
    else:
        cart["items"][product_id]["quantity"] = quantity

    cart = _recalculate(cart)
    _save_cart(request, cart)
    return Response(cart)


@api_view(["DELETE"])
@permission_classes([AllowAny])
def cart_remove(request, product_id: str):
    cart = _get_cart(request)
    cart["items"].pop(product_id, None)
    cart = _recalculate(cart)
    _save_cart(request, cart)
    return Response(cart)


@api_view(["DELETE"])
@permission_classes([AllowAny])
def cart_clear(request):
    cache.delete(_cart_key(request))
    return Response({"items": {}, "total": "0.00"})
