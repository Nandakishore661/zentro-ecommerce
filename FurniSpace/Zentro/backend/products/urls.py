
from django.urls import path
from .views import (
    ProductListAPIView,
    ProductDetailAPIView,
    WishlistListCreateAPIView,
    WishlistDeleteAPIView,
)

urlpatterns = [
    path("", ProductListAPIView.as_view(), name="product-list"),
    path("wishlist/", WishlistListCreateAPIView.as_view(), name="wishlist-list-create"),
    path("wishlist/<int:pk>/", WishlistDeleteAPIView.as_view(), name="wishlist-delete"),
    path("<int:pk>/", ProductDetailAPIView.as_view(), name="product-detail"),
]
