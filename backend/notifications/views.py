from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils.text import slugify

from .models import Trigger, NotificationTemplate, NotificationLog
from .serializers import TriggerSerializer, NotificationTemplateSerializer, NotificationLogSerializer
from .services import dispatch_single_template, fire_event_trigger


# -------------------------------------------------------------
# 1. Triggers API
# -------------------------------------------------------------
@api_view(['GET', 'POST'])
def trigger_list_create(request):
    """
    GET: List all triggers with their 3 channel templates (Admin Matrix table)
    POST: Create a new trigger (automatically initializes WhatsApp, Email, Web Push templates)
    """
    if request.method == 'GET':
        triggers = Trigger.objects.all().prefetch_related('templates')
        serializer = TriggerSerializer(triggers, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        name = request.data.get('name', '').strip()
        description = request.data.get('description', '').strip()

        if not name:
            return Response({'error': 'Trigger name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        event_key = slugify(name).replace('-', '_')
        # Ensure unique event_key
        original_key = event_key
        counter = 1
        while Trigger.objects.filter(event_key=event_key).exists():
            event_key = f"{original_key}_{counter}"
            counter += 1

        trigger = Trigger.objects.create(
            name=name,
            event_key=event_key,
            description=description
        )

        # Automatically create default templates for all 3 channels
        channels = [
            ('whatsapp', '', f"Hello {{name}}, update regarding {name}!"),
            ('email', f"Notification: {name}", f"Hi {{name}},\n\nThis is an automated notification regarding {name}.\n\nBest regards,\nSupport Team"),
            ('web_push', f"{name} Alert", f"Hello {{name}}, you have a new update regarding {name}.")
        ]
        for ch, sub, body in channels:
            NotificationTemplate.objects.create(
                trigger=trigger,
                channel=ch,
                is_active=True,
                subject=sub,
                body=body
            )

        serializer = TriggerSerializer(trigger)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
def trigger_delete(request, pk):
    """Delete a custom trigger"""
    trigger = get_object_or_404(Trigger, pk=pk)
    trigger.delete()
    return Response({'message': f"Trigger '{trigger.name}' deleted."}, status=status.HTTP_204_NO_CONTENT)


# -------------------------------------------------------------
# 2. Templates API
# -------------------------------------------------------------
@api_view(['PUT', 'PATCH'])
def template_update(request, pk):
    """
    Edit template subject, body, or active status
    """
    template = get_object_or_404(NotificationTemplate, pk=pk)
    data = request.data

    if 'subject' in data:
        template.subject = data['subject']
    if 'body' in data:
        template.body = data['body']
    if 'is_active' in data:
        template.is_active = bool(data['is_active'])

    template.save()
    serializer = NotificationTemplateSerializer(template)
    return Response(serializer.data)


@api_view(['POST', 'PATCH'])
def template_toggle(request, pk):
    """
    Toggle on/off switch for this channel template
    """
    template = get_object_or_404(NotificationTemplate, pk=pk)
    template.is_active = not template.is_active
    template.save()
    serializer = NotificationTemplateSerializer(template)
    return Response({
        'id': template.id,
        'is_active': template.is_active,
        'channel': template.channel,
        'trigger_name': template.trigger.name,
        'message': f"Turned {'ON' if template.is_active else 'OFF'} {template.get_channel_display()} for '{template.trigger.name}'"
    })


@api_view(['POST'])
def template_test_send(request, pk):
    """
    Test send the template for this single cell to a recipient
    """
    template = get_object_or_404(NotificationTemplate, pk=pk)
    recipient_info = {
        'phone': request.data.get('phone'),
        'email': request.data.get('email')
    }
    extra_context = {
        'name': request.data.get('name', 'Alex Smith')
    }

    result = dispatch_single_template(template, recipient_info=recipient_info, extra_context=extra_context)
    return Response(result)


# -------------------------------------------------------------
# 3. Events Trigger API (Website Simulator)
# -------------------------------------------------------------
@api_view(['POST'])
def fire_event(request):
    """
    Fires an event when user performs an action on website (Login, Logout, Inactivity, etc.)
    Fires all active channels configured for this trigger in the admin table.
    """
    event_key = request.data.get('event_key') or request.data.get('event')
    if not event_key:
        return Response({'error': 'event_key is required (e.g. login, logout, not_logged_in_1_day)'}, status=status.HTTP_400_BAD_REQUEST)

    user_context = request.data.get('user', {})
    outcome = fire_event_trigger(event_key, user_context)
    return Response(outcome)


# -------------------------------------------------------------
# 4. Activity Logs API
# -------------------------------------------------------------
@api_view(['GET'])
def log_list(request):
    """Returns recent notification logs for audit & activity feed"""
    logs = NotificationLog.objects.all().order_by('-created_at')[:50]
    serializer = NotificationLogSerializer(logs, many=True)
    return Response(serializer.data)


# -------------------------------------------------------------
# 5. Database Initializer / Seeder
# -------------------------------------------------------------
@api_view(['POST', 'GET'])
def seed_initial_data(request):
    """
    Seeds initial triggers and templates matching the assignment PDF specification.
    """
    initial_triggers = [
        {
            "name": "Login",
            "event_key": "login",
            "description": "User signs in on the website",
            "templates": {
                "whatsapp": {"subject": "", "body": "Welcome back, {name}! You've successfully logged in."},
                "email": {"subject": "Successful Login Notification", "body": "Hello {name},\n\nYou logged in successfully to your account at {time}.\n\nIf this was not you, please secure your account immediately."},
                "web_push": {"subject": "Welcome back!", "body": "You logged in successfully. Have a productive session!"}
            }
        },
        {
            "name": "Logout",
            "event_key": "logout",
            "description": "User signs out",
            "templates": {
                "whatsapp": {"subject": "", "body": "Hi {name}, you have logged out safely. See you soon!"},
                "email": {"subject": "You have been logged out", "body": "Hi {name},\n\nYou have successfully logged out of your session. Thank you for visiting!"},
                "web_push": {"subject": "Logged Out Safely", "body": "You have signed out. We look forward to seeing you back soon."}
            }
        },
        {
            "name": "Not logged in for 1 day",
            "event_key": "not_logged_in_1_day",
            "description": "User has not visited the website for 24 hours",
            "templates": {
                "whatsapp": {"subject": "", "body": "Hey {name}, we missed you today! Check out what's new on the platform."},
                "email": {"subject": "We missed you today!", "body": "Hi {name},\n\nIt has been 24 hours since your last visit. Log in to catch up on your notifications and updates."},
                "web_push": {"subject": "Catch up on updates", "body": "Hey {name}, you have unread updates waiting for you."}
            }
        },
        {
            "name": "Not logged in for 1 week",
            "event_key": "not_logged_in_1_week",
            "description": "User has not visited for 7 days",
            "templates": {
                "whatsapp": {"subject": "", "body": "We miss you, {name}! Come back and see what you've been missing."},
                "email": {"subject": "It's been a week...", "body": "Hello {name},\n\nIt's been a whole week since you checked in! We've added exciting new features. Come check them out."},
                "web_push": {"subject": "Come visit us again", "body": "We miss you, {name}! Come back to see new updates."}
            }
        },
        {
            "name": "Password reset",
            "event_key": "password_reset",
            "description": "User asks to reset password",
            "templates": {
                "whatsapp": {"subject": "", "body": "Security Alert: A password reset request was initiated for your account."},
                "email": {"subject": "Reset your password", "body": "Hello {name},\n\nYou requested a password reset. Click the secure link to set your new password. If you didn't request this, ignore this email."},
                "web_push": {"subject": "Password Reset Requested", "body": "Password reset email sent. Check your inbox to complete the reset."}
            }
        },
        {
            "name": "Order placed",
            "event_key": "order_placed",
            "description": "User completes a purchase",
            "templates": {
                "whatsapp": {"subject": "", "body": "Order Confirmed! Your order {order_id} for {amount} is on its way."},
                "email": {"subject": "Order Confirmation - {order_id}", "body": "Thank you for your order {name}!\n\nYour order {order_id} ({amount}) has been received and is being processed."},
                "web_push": {"subject": "Order Received!", "body": "Thank you! Order {order_id} confirmed."}
            }
        }
    ]

    created_count = 0
    for item in initial_triggers:
        trigger, created = Trigger.objects.get_or_create(
            event_key=item["event_key"],
            defaults={
                "name": item["name"],
                "description": item["description"]
            }
        )
        if created:
            created_count += 1

        for channel, tpl in item["templates"].items():
            NotificationTemplate.objects.get_or_create(
                trigger=trigger,
                channel=channel,
                defaults={
                    "is_active": True,
                    "subject": tpl["subject"],
                    "body": tpl["body"]
                }
            )

    return Response({
        "message": f"Database successfully initialized with {len(initial_triggers)} triggers.",
        "created_triggers": created_count,
        "total_triggers": Trigger.objects.count()
    })
