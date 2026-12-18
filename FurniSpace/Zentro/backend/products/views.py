
from django.db.models import Q

from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated

from .models import Product, Wishlist
from .serializers import ProductSerializer, WishlistSerializer


class ProductPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 100


class ProductListAPIView(generics.ListAPIView):
    serializer_class = ProductSerializer
    pagination_class = ProductPagination

    def get_queryset(self):
        queryset = Product.objects.all()

        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        featured = self.request.query_params.get("featured")
        ordering = self.request.query_params.get("ordering")
        max_price = self.request.query_params.get("max_price")

        if category:
            queryset = queryset.filter(category__iexact=category)

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(category__icontains=search)
                | Q(description__icontains=search)
                | Q(sku__icontains=search)
            )

        if featured in ["true", "1"]:
            queryset = queryset.filter(featured=True)

        if max_price:
            try:
                queryset = queryset.filter(price__lte=max_price)
            except (ValueError, TypeError):
                pass

        if ordering in ["price", "-price", "name", "-name", "-created_at"]:
            queryset = queryset.order_by(ordering)

        return queryset


class ProductDetailAPIView(generics.RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer


# GET and POST wishlist
class WishlistListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(
            user=self.request.user
        ).select_related("product")

    def perform_create(self, serializer):
        product = serializer.validated_data["product"]

        wishlist_item, created = Wishlist.objects.get_or_create(
            user=self.request.user,
            product=product
        )

        serializer.instance = wishlist_item


# DELETE wishlist item
class WishlistDeleteAPIView(generics.DestroyAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)
