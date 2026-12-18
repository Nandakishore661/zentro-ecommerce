
import json
from decimal import Decimal, InvalidOperation
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from products.models import Product


class Command(BaseCommand):
    help = "Import Zentro products from products_data.json"

    def handle(self, *args, **options):
        json_file = Path(settings.BASE_DIR) / "products_data.json"

        if not json_file.exists():
            raise CommandError(
                f"Product JSON file not found: {json_file}"
            )

        try:
            with json_file.open("r", encoding="utf-8") as file:
                products = json.load(file)
        except json.JSONDecodeError as error:
            raise CommandError(f"Invalid JSON file: {error}")

        if not isinstance(products, list):
            raise CommandError("The JSON file must contain a product list.")

        imported = 0
        updated = 0
        skipped = 0

        valid_categories = {
            choice[0]
            for choice in Product.CATEGORY_CHOICES
        }

        for item in products:
            try:
                sku = str(item.get("sku", "")).strip()
                name = str(item.get("name", "")).strip()
                category = str(item.get("category", "")).strip()
                image = str(item.get("image", "")).strip()

                if not sku or not name or not image:
                    skipped += 1
                    self.stdout.write(
                        self.style.WARNING(
                            f"Skipped product with missing SKU, name or image."
                        )
                    )
                    continue

                if category not in valid_categories:
                    skipped += 1
                    self.stdout.write(
                        self.style.WARNING(
                            f"Skipped {name}: unknown category {category}"
                        )
                    )
                    continue

                price = Decimal(str(item.get("price", 0)))
                old_price_value = item.get("oldPrice")

                old_price = (
                    Decimal(str(old_price_value))
                    if old_price_value is not None
                    else None
                )

                stock = max(0, int(item.get("stock", 0)))

                product, created = Product.objects.update_or_create(
                    sku=sku,
                    defaults={
                        "name": name,
                        "category": category,
                        "price": price,
                        "old_price": old_price,
                        "description": str(
                            item.get("description", "")
                        ),
                        "image": image,
                        "stock": stock,
                        "featured": bool(item.get("featured", False)),
                    },
                )

                if created:
                    imported += 1
                else:
                    updated += 1

            except (InvalidOperation, TypeError, ValueError) as error:
                skipped += 1
                self.stdout.write(
                    self.style.WARNING(
                        f"Skipped product {item.get('name', 'Unknown')}: {error}"
                    )
                )

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS("Zentro import completed!"))
        self.stdout.write(f"New products imported: {imported}")
        self.stdout.write(f"Existing products updated: {updated}")
        self.stdout.write(f"Products skipped: {skipped}")
        self.stdout.write(
            f"Total products in database: {Product.objects.count()}"
        )
