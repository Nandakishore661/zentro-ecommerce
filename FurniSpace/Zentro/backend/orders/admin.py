
from django.contrib import admin
from .models import Cart, CartItem, Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = (
        "product",
        "product_name",
        "product_image",
        "product_price",
        "quantity",
        "line_total",
    )

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "order_number",
        "user",
        "full_name",
        "total_amount",
        "status",
        "payment_status",
        "payment_method",
        "created_at",
    )

    list_filter = (
        "status",
        "payment_status",
        "payment_method",
        "created_at",
    )

    search_fields = (
        "order_number",
        "user__username",
        "full_name",
        "email",
        "phone",
    )

    list_editable = ("status",)

    readonly_fields = (
        "order_number",
        "user",
        "subtotal",
        "shipping_fee",
        "total_amount",
        "payment_status",
        "payment_method",
        "razorpay_order_id",
        "razorpay_payment_id",
        "created_at",
        "updated_at",
    )

    inlines = [OrderItemInline]
    ordering = ("-created_at",)
    list_per_page = 25


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "total_items",
        "subtotal",
        "created_at",
    )

    search_fields = ("user__username", "user__email")
    inlines = [CartItemInline]


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "cart",
        "product",
        "quantity",
        "created_at",
    )

    search_fields = (
        "cart__user__username",
        "product__name",
        "product__sku",
    )
