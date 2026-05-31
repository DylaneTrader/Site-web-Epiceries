from django.urls import path
from .views import cart_add, cart_clear, cart_detail, cart_remove, cart_update

urlpatterns = [
    path("", cart_detail, name="cart-detail"),
    path("add/", cart_add, name="cart-add"),
    path("<str:product_id>/", cart_update, name="cart-update"),
    path("<str:product_id>/remove/", cart_remove, name="cart-remove"),
    path("clear/", cart_clear, name="cart-clear"),
]
