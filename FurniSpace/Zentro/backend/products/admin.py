
from django.contrib import admin
from .models import Product, Wishlist


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "sku",
        "name",
        "category",
        "price",
        "stock",
        "featured",
        "in_stock",
        "created_at",
    )

    list_filter = (
        "category",
        "featured",
        "in_stock",
        "created_at",
    )

    search_fields = (
        "sku",
        "name",
        "description",
    )

    list_editable = (
        "price",
        "stock",
        "featured",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)

    list_per_page = 25


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "user",
        "product",
        "created_at",
    )

    search_fields = (
        "user__username",
        "product__name",
        "product__sku",
    )

    list_filter = ("created_at",)

    readonly_fields = ("created_at",)

    ordering = ("-created_at",)

    list_per_page = 25
