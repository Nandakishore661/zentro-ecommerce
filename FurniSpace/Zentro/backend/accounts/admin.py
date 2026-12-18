
from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin

from .models import Address


admin.site.unregister(User)


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        "id",
        "username",
        "email",
        "first_name",
        "last_name",
        "is_active",
        "is_staff",
        "date_joined",
    )

    list_filter = (
        "is_active",
        "is_staff",
        "is_superuser",
        "date_joined",
    )

    search_fields = (
        "username",
        "email",
        "first_name",
        "last_name",
    )

    ordering = ("-date_joined",)
    list_per_page = 25


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "user",
        "full_name",
        "phone",
        "city",
        "state",
        "postal_code",
        "is_default",
    )

    list_filter = (
        "city",
        "state",
        "country",
        "is_default",
    )

    search_fields = (
        "user__username",
        "full_name",
        "phone",
        "city",
        "postal_code",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    list_per_page = 25
