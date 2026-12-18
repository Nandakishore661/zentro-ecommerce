
from rest_framework import serializers
from .models import Product, Wishlist


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name",
            "category",
            "price",
            "old_price",
            "description",
            "image",
            "stock",
            "featured",
            "in_stock",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "in_stock",
            "created_at",
            "updated_at",
        ]


class WishlistSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    product_id = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=Product.objects.all(),
        write_only=True
    )

    class Meta:
        model = Wishlist
        fields = [
            "id",
            "product",
            "product_id",
            "created_at",
        ]

        read_only_fields = ["id", "created_at"]
