
import razorpay

from decimal import Decimal

from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from products.models import Product

from .models import Cart, CartItem, Order, OrderItem
from .serializers import (
    CartSerializer,
    CartItemSerializer,
    CheckoutCreateSerializer,
    OrderSerializer,
)


# =========================
# RAZORPAY CLIENT
# =========================

def get_razorpay_client():
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        raise ValueError("Razorpay API keys are not configured.")

    return razorpay.Client(
        auth=(
            settings.RAZORPAY_KEY_ID,
            settings.RAZORPAY_KEY_SECRET
        )
    )


# =========================
# CART API
# =========================

class CartAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart = Cart.objects.prefetch_related(
            "items__product"
        ).get(pk=cart.pk)

        serializer = CartSerializer(cart)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


class CartItemAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        product_id = request.data.get("product_id")
        quantity = request.data.get("quantity", 1)

        if not product_id:
            return Response(
                {"detail": "Product ID is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {"detail": "Quantity must be a valid number."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity < 1:
            return Response(
                {"detail": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(Product, pk=product_id)

        if not product.in_stock or product.stock < 1:
            return Response(
                {"detail": "This product is out of stock."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            cart, created = Cart.objects.get_or_create(
                user=request.user
            )

            cart_item = CartItem.objects.filter(
                cart=cart,
                product=product
            ).first()

            new_quantity = quantity

            if cart_item:
                new_quantity += cart_item.quantity

            if new_quantity > product.stock:
                return Response(
                    {
                        "detail": (
                            f"Only {product.stock} items are "
                            "available in stock."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            if cart_item:
                cart_item.quantity = new_quantity
                cart_item.save()
            else:
                cart_item = CartItem.objects.create(
                    cart=cart,
                    product=product,
                    quantity=quantity
                )

        return Response(
            CartItemSerializer(cart_item).data,
            status=status.HTTP_201_CREATED
        )


class CartItemDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        cart_item = get_object_or_404(
            CartItem,
            pk=pk,
            cart=cart
        )

        serializer = CartItemSerializer(
            cart_item,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        cart_item = get_object_or_404(
            CartItem,
            pk=pk,
            cart=cart
        )

        cart_item.delete()

        return Response(
            {"message": "Product removed from cart."},
            status=status.HTTP_200_OK
        )


class ClearCartAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        cart.items.all().delete()

        return Response(
            {"message": "Cart cleared successfully."},
            status=status.HTTP_200_OK
        )


# =========================
# CHECKOUT API
# =========================

class CheckoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutCreateSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        checkout_data = serializer.validated_data

        try:
            with transaction.atomic():

                cart = Cart.objects.select_for_update().filter(
                    user=request.user
                ).first()

                if not cart:
                    return Response(
                        {"detail": "Your cart is empty."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                cart_items = list(
                    CartItem.objects.select_for_update()
                    .filter(cart=cart)
                    .order_by("product_id")
                )

                if not cart_items:
                    return Response(
                        {"detail": "Your cart is empty."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                subtotal = Decimal("0.00")
                order_products = []

                for cart_item in cart_items:

                    product = Product.objects.select_for_update().get(
                        pk=cart_item.product_id
                    )

                    if (
                        not product.in_stock
                        or product.stock < cart_item.quantity
                    ):
                        return Response(
                            {
                                "detail": (
                                    f"Insufficient stock for "
                                    f"{product.name}. "
                                    f"Available stock: {product.stock}."
                                )
                            },
                            status=status.HTTP_400_BAD_REQUEST
                        )

                    line_total = (
                        product.price * cart_item.quantity
                    )

                    subtotal += line_total

                    order_products.append({
                        "product": product,
                        "name": product.name,
                        "image": product.image,
                        "price": product.price,
                        "quantity": cart_item.quantity,
                        "line_total": line_total,
                    })

                shipping_fee = Decimal("0.00")
                total_amount = subtotal + shipping_fee

                payment_method = checkout_data["payment_method"]

                order_status = (
                    "confirmed"
                    if payment_method == "cod"
                    else "pending"
                )

                order = Order.objects.create(
                    user=request.user,
                    full_name=checkout_data["full_name"],
                    email=checkout_data["email"],
                    phone=checkout_data["phone"],
                    address_line1=checkout_data["address_line1"],
                    address_line2=checkout_data.get(
                        "address_line2", ""
                    ),
                    city=checkout_data["city"],
                    state=checkout_data["state"],
                    postal_code=checkout_data["postal_code"],
                    country=checkout_data.get("country", "India"),
                    subtotal=subtotal,
                    shipping_fee=shipping_fee,
                    total_amount=total_amount,
                    payment_method=payment_method,
                    payment_status="pending",
                    status=order_status,
                )

                for item in order_products:

                    OrderItem.objects.create(
                        order=order,
                        product=item["product"],
                        product_name=item["name"],
                        product_image=item["image"],
                        product_price=item["price"],
                        quantity=item["quantity"],
                        line_total=item["line_total"],
                    )

                    if payment_method == "cod":
                        product = item["product"]
                        product.stock -= item["quantity"]
                        product.save(
                            update_fields=[
                                "stock",
                                "in_stock",
                                "updated_at",
                            ]
                        )

                if payment_method == "cod":
                    CartItem.objects.filter(
                        cart=cart
                    ).delete()

                order_data = OrderSerializer(order).data

            return Response(
                {
                    "message": "Order created successfully.",
                    "order": order_data,
                },
                status=status.HTTP_201_CREATED
            )

        except Product.DoesNotExist:
            return Response(
                {
                    "detail": (
                        "A product in your cart is no longer available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )


# =========================
# RAZORPAY CREATE ORDER API
# =========================

class CreateRazorpayOrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        try:
            with transaction.atomic():

                order = Order.objects.select_for_update().get(
                    pk=pk,
                    user=request.user
                )

                if order.payment_method != "razorpay":
                    return Response(
                        {
                            "error": "This order is not an online payment order."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if order.payment_status == "paid":
                    return Response(
                        {
                            "error": "This order has already been paid."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if order.razorpay_order_id:
                    return Response(
                        {
                            "key_id": settings.RAZORPAY_KEY_ID,
                            "razorpay_order_id": order.razorpay_order_id,
                            "amount": int(order.total_amount * 100),
                            "currency": "INR",
                            "order_id": order.id,
                            "order_number": str(order.order_number),
                        },
                        status=status.HTTP_200_OK
                    )

                client = get_razorpay_client()

                amount_in_paise = int(
                    order.total_amount * 100
                )

                razorpay_order = client.order.create(
                    data={
                        "amount": amount_in_paise,
                        "currency": "INR",
                        "receipt": str(order.order_number),
                    }
                )

                order.razorpay_order_id = razorpay_order["id"]

                order.save(
                    update_fields=["razorpay_order_id"]
                )

                return Response(
                    {
                        "key_id": settings.RAZORPAY_KEY_ID,
                        "razorpay_order_id": razorpay_order["id"],
                        "amount": amount_in_paise,
                        "currency": "INR",
                        "order_id": order.id,
                        "order_number": str(order.order_number),
                    },
                    status=status.HTTP_201_CREATED
                )

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        except Exception:
            return Response(
                {
                    "error": "Unable to create Razorpay order. Check server configuration and Razorpay credentials."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


# =========================
# CUSTOMER ORDER LIST API
# =========================

class OrderListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = Order.objects.filter(
            user=request.user
        ).prefetch_related("items")

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# =========================
# CUSTOMER ORDER DETAIL API
# =========================

class OrderDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            pk=pk,
            user=request.user
        )

        serializer = OrderSerializer(order)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )



# =========================
# RAZORPAY PAYMENT VERIFICATION API
# =========================

class VerifyRazorpayPaymentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        razorpay_payment_id = request.data.get(
            "razorpay_payment_id"
        )

        razorpay_order_id = request.data.get(
            "razorpay_order_id"
        )

        razorpay_signature = request.data.get(
            "razorpay_signature"
        )

        if not all([
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature
        ]):
            return Response(
                {"error": "Payment details are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = get_razorpay_client()

            with transaction.atomic():

                order = Order.objects.select_for_update().get(
                    pk=pk,
                    user=request.user
                )

                if order.payment_method != "razorpay":
                    return Response(
                        {"error": "This is not a Razorpay order."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if order.payment_status == "paid":
                    if order.razorpay_payment_id == razorpay_payment_id:
                        return Response(
                            {
                                "message": "Payment already verified.",
                                "order_id": order.id,
                                "payment_status": "paid"
                            },
                            status=status.HTTP_200_OK
                        )

                    return Response(
                        {"error": "This order has already been paid."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if order.razorpay_order_id != razorpay_order_id:
                    return Response(
                        {"error": "Razorpay order ID mismatch."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Verify Razorpay signature.
                client.utility.verify_payment_signature({
                    "razorpay_order_id": razorpay_order_id,
                    "razorpay_payment_id": razorpay_payment_id,
                    "razorpay_signature": razorpay_signature
                })

                # Fetch payment details directly from Razorpay.
                payment = client.payment.fetch(
                    razorpay_payment_id
                )

                if payment.get("order_id") != order.razorpay_order_id:
                    return Response(
                        {"error": "Payment does not belong to this order."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                expected_amount = int(
                    order.total_amount * 100
                )

                if payment.get("amount") != expected_amount:
                    return Response(
                        {"error": "Payment amount mismatch."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if payment.get("currency") != "INR":
                    return Response(
                        {"error": "Invalid payment currency."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if payment.get("status") != "captured":
                    return Response(
                        {
                            "error": (
                                "Payment is not captured yet. "
                                "Please wait and try again."
                            ),
                            "payment_status": payment.get("status")
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Lock and validate products before reducing stock.
                order_items = list(
                    order.items.select_related("product").order_by(
                        "product_id"
                    )
                )

                product_items = [
                    item for item in order_items
                    if item.product_id is not None
                ]

                products = {
                    product.pk: product
                    for product in Product.objects.select_for_update().filter(
                        pk__in=[
                            item.product_id for item in product_items
                        ]
                    ).order_by("pk")
                }

                for item in product_items:
                    product = products.get(item.product_id)

                    if (
                        not product
                        or not product.in_stock
                        or product.stock < item.quantity
                    ):
                        return Response(
                            {
                                "error": (
                                    "Payment was captured, but stock is "
                                    "insufficient. Contact support for "
                                    "a refund."
                                )
                            },
                            status=status.HTTP_409_CONFLICT
                        )

                # Reduce stock only after verified captured payment.
                for item in product_items:
                    product = products[item.product_id]
                    product.stock -= item.quantity
                    product.save(
                        update_fields=[
                            "stock",
                            "in_stock",
                            "updated_at"
                        ]
                    )

                order.razorpay_payment_id = razorpay_payment_id
                order.payment_status = "paid"
                order.status = "confirmed"

                order.save(
                    update_fields=[
                        "razorpay_payment_id",
                        "payment_status",
                        "status",
                        "updated_at"
                    ]
                )

                # Remove only the purchased products from this cart.
                cart = Cart.objects.filter(
                    user=request.user
                ).first()

                if cart:
                    for item in order_items:
                        if item.product_id:
                            CartItem.objects.filter(
                                cart=cart,
                                product_id=item.product_id
                            ).delete()

            return Response(
                {
                    "message": "Payment verified successfully.",
                    "order_id": order.id,
                    "order_number": str(order.order_number),
                    "payment_status": order.payment_status,
                    "order_status": order.status
                },
                status=status.HTTP_200_OK
            )

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        except razorpay.errors.SignatureVerificationError:
            return Response(
                {"error": "Invalid Razorpay payment signature."},
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            return Response(
                {
                    "error": (
                        "Payment verification failed. "
                        "Please check the payment details and server logs."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )


# =========================
# CUSTOMER CANCEL ORDER API
# =========================

class CancelOrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        try:
            with transaction.atomic():

                # Lock the order to prevent duplicate cancellation.
                order = Order.objects.select_for_update().get(
                    pk=pk,
                    user=request.user
                )

                # Prevent repeated cancellation.
                if order.status == "cancelled":
                    return Response(
                        {"error": "This order is already cancelled."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Only pending or confirmed orders can be cancelled.
                if order.status not in ["pending", "confirmed"]:
                    return Response(
                        {
                            "error": (
                                "This order cannot be cancelled because "
                                "it is already being processed or shipped."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Paid online orders need a real refund first.
                if order.payment_status == "paid":
                    return Response(
                        {
                            "error": (
                                "This order has already been paid. "
                                "A refund must be processed before cancellation."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Prevent cancellation while a Razorpay payment attempt
                # exists, because payment may still be captured.
                if (
                    order.payment_method == "razorpay"
                    and order.razorpay_order_id
                ):
                    return Response(
                        {
                            "error": (
                                "An online payment attempt exists. "
                                "Please contact support to verify payment "
                                "before cancelling this order."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                # Restore stock for COD orders.
                if order.payment_method == "cod":

                    order_items = list(
                        order.items.select_related("product").all()
                    )

                    for item in order_items:

                        if item.product_id:
                            product = Product.objects.select_for_update().get(
                                pk=item.product_id
                            )

                            product.stock += item.quantity
                            product.in_stock = product.stock > 0

                            product.save(
                                update_fields=[
                                    "stock",
                                    "in_stock",
                                    "updated_at",
                                ]
                            )

                # Update order status.
                order.status = "cancelled"

                order.save(
                    update_fields=[
                        "status",
                        "updated_at",
                    ]
                )

            return Response(
                {
                    "message": "Order cancelled successfully.",
                    "order_id": order.id,
                    "order_number": str(order.order_number),
                    "order_status": order.status,
                    "payment_status": order.payment_status,
                },
                status=status.HTTP_200_OK
            )

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND
            )
