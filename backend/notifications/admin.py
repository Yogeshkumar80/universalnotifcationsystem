from django.contrib import admin
from .models import Trigger, NotificationTemplate, NotificationLog

class NotificationTemplateInline(admin.TabularInline):
    model = NotificationTemplate
    extra = 0
    fields = ('channel', 'is_active', 'subject', 'body', 'updated_at')
    readonly_fields = ('updated_at',)


@admin.register(Trigger)
class TriggerAdmin(admin.ModelAdmin):
    list_display = ('name', 'event_key', 'description', 'created_at')
    search_fields = ('name', 'event_key')
    inlines = [NotificationTemplateInline]


@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = ('trigger', 'channel', 'is_active', 'subject', 'updated_at')
    list_filter = ('channel', 'is_active')
    search_fields = ('trigger__name', 'subject', 'body')


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'trigger_name', 'channel', 'recipient', 'status')
    list_filter = ('status', 'channel')
    search_fields = ('trigger_name', 'recipient', 'message')
    readonly_fields = ('created_at',)
