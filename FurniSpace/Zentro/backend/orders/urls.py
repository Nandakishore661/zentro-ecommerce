
from django.urls import path

from .views import (
    CartAPIView,
    CartItemAPIView,
    CartItemDetailAPIView,
    ClearCartAPIView,
    CheckoutAPIView,
    CreateRazorpayOrderAPIView,
    OrderListAPIView,
    OrderDetailAPIView,
    VerifyRazorpayPaymentAPIView,
)
from .views import (
    # Keep your existing imports
    CancelOrderAPIView,
)

urlpatterns = [
    # =========================
    # CART
    # =========================

    path(
        "cart/",
        CartAPIView.as_view(),
        name="cart"
    ),

    path(
        "cart/items/",
        CartItemAPIView.as_view(),
        name="cart-add-item"
    ),

    path(
        "cart/items/<int:pk>/",
        CartItemDetailAPIView.as_view(),
        name="cart-item-detail"
    ),

    path(
        "cart/clear/",
        ClearCartAPIView.as_view(),
        name="cart-clear"
    ),

    # =========================
    # CHECKOUT
    # =========================

    path(
        "checkout/",
        CheckoutAPIView.as_view(),
        name="checkout"
    ),

    # =========================
    # RAZORPAY
    # =========================

    path(
        "<int:pk>/razorpay/create/",
        CreateRazorpayOrderAPIView.as_view(),
        name="razorpay-create"
    ),

    # =========================
    # CUSTOMER ORDERS
    # =========================

    path(
        "",
        OrderListAPIView.as_view(),
        name="order-list"
    ),

    path(
        "<int:pk>/",
        OrderDetailAPIView.as_view(),
        name="order-detail"
    ),
    path(
    "<int:pk>/razorpay/verify/",
    VerifyRazorpayPaymentAPIView.as_view(),
    name="razorpay-verify"
),
    
path(
    "<int:pk>/cancel/",
    CancelOrderAPIView.as_view(),
    name="cancel-order",
),
]
