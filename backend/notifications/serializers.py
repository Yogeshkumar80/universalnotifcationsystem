from rest_framework import serializers
from .models import Trigger, NotificationTemplate, NotificationLog

class NotificationTemplateSerializer(serializers.ModelSerializer):
    trigger_name = serializers.CharField(source='trigger.name', read_only=True)

    class Meta:
        model = NotificationTemplate
        fields = ['id', 'trigger', 'trigger_name', 'channel', 'is_active', 'subject', 'body', 'updated_at']


class TriggerSerializer(serializers.ModelSerializer):
    templates = NotificationTemplateSerializer(many=True, read_only=True)

    class Meta:
        model = Trigger
        fields = ['id', 'name', 'event_key', 'description', 'created_at', 'templates']


class NotificationLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationLog
        fields = ['id', 'trigger_name', 'channel', 'recipient', 'subject', 'message', 'status', 'details', 'created_at']
