
from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )
    product_image = serializers.URLField(
        source="product.image",
        read_only=True
    )
    product_price = serializers.DecimalField(
        source="product.price",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )
    product_stock = serializers.IntegerField(
        source="product.stock",
        read_only=True
    )
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_image",
            "product_price",
            "product_stock",
            "quantity",
            "line_total",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "product_name",
            "product_image",
            "product_price",
            "product_stock",
            "line_total",
            "created_at",
            "updated_at",
        ]

    def get_line_total(self, obj):
        return obj.product.price * obj.quantity

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Quantity must be at least 1."
            )
        return value

    def validate(self, attrs):
        product = self.instance.product if self.instance else attrs.get("product")

        if product and not product.in_stock:
            raise serializers.ValidationError(
                "This product is currently out of stock."
            )

        if product and attrs.get("quantity", self.instance.quantity if self.instance else 1) > product.stock:
            raise serializers.ValidationError(
                "Requested quantity exceeds available stock."
            )

        return attrs


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Cart
        fields = [
            "id",
            "items",
            "total_items",
            "subtotal",
            "created_at",
            "updated_at",
        ]


from rest_framework import serializers


class CheckoutCreateSerializer(serializers.Serializer):

    full_name = serializers.CharField(max_length=150)

    email = serializers.EmailField()

    phone = serializers.CharField(max_length=20)

    address_line1 = serializers.CharField(max_length=255)

    address_line2 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True
    )

    city = serializers.CharField(max_length=100)

    state = serializers.CharField(max_length=100)

    postal_code = serializers.CharField(max_length=20)

    country = serializers.CharField(
        max_length=100,
        default="India"
    )

    payment_method = serializers.ChoiceField(
        choices=["cod", "razorpay"]
    )

    def validate_phone(self, value):
        cleaned = value.replace("+", "").replace("-", "")
        cleaned = cleaned.replace(" ", "").replace("(", "").replace(")", "")

        if not cleaned.isdigit() or len(cleaned) < 7 or len(cleaned) > 15:
            raise serializers.ValidationError(
                "Enter a valid phone number."
            )

        return value

    def validate_postal_code(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Postal code is required."
            )

        return value


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product",
            "product_name",
            "product_image",
            "product_price",
            "quantity",
            "line_total",
        ]

        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "full_name",
            "email",
            "phone",
            "address_line1",
            "address_line2",
            "city",
            "state",
            "postal_code",
            "country",
            "items",
            "subtotal",
            "shipping_fee",
            "total_amount",
            "status",
            "payment_status",
            "payment_method",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields
