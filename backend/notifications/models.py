from django.db import models

class Trigger(models.Model):
    """
    Represents an event on the website that can cause notifications to be sent.
    Examples: Login, Logout, Not logged in for 1 day, Order placed, etc.
    One Trigger = One Row in the Admin Table.
    """
    name = models.CharField(max_length=100, unique=True, help_text="Display name of the trigger (e.g. 'Login')")
    event_key = models.SlugField(max_length=100, unique=True, help_text="Unique machine-readable key (e.g. 'login')")
    description = models.CharField(max_length=255, blank=True, help_text="When it fires description")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.name


class NotificationTemplate(models.Model):
    """
    Represents the template for a specific channel on a specific trigger.
    Each cell in the Admin Table = One NotificationTemplate.
    """
    CHANNEL_CHOICES = [
        ('whatsapp', 'WhatsApp'),
        ('email', 'Email'),
        ('web_push', 'Web Push'),
    ]

    trigger = models.ForeignKey(Trigger, on_delete=models.CASCADE, related_name='templates')
    channel = models.CharField(max_length=20, choices=CHANNEL_CHOICES)
    is_active = models.BooleanField(default=True, help_text="Turn on / off this channel for this trigger")
    subject = models.CharField(max_length=255, blank=True, default="", help_text="Subject line (for Email) or Title (for Web Push)")
    body = models.TextField(help_text="Message text. Supports placeholders like {name}, {email}")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('trigger', 'channel')
        ordering = ['trigger', 'channel']

    def __str__(self):
        status = "ON" if self.is_active else "OFF"
        return f"{self.trigger.name} - {self.get_channel_display()} [{status}]"


class NotificationLog(models.Model):
    """
    Records every notification attempted, sent, or simulated.
    Powers the activity feed and audit trail for recruiters/evaluators.
    """
    STATUS_CHOICES = [
        ('SENT', 'Sent (Live API)'),
        ('SIMULATED', 'Simulated (Sandbox)'),
        ('FAILED', 'Failed'),
    ]

    trigger_name = models.CharField(max_length=100)
    channel = models.CharField(max_length=20)
    recipient = models.CharField(max_length=255)
    subject = models.CharField(max_length=255, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SIMULATED')
    details = models.TextField(blank=True, help_text="API response or simulation notes")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.created_at.strftime('%Y-%m-%d %H:%M:%S')}] {self.trigger_name} via {self.channel}: {self.status}"
