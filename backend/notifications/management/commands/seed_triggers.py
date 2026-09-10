from django.core.management.base import BaseCommand
from notifications.models import Trigger, NotificationTemplate

class Command(BaseCommand):
    help = "Pre-populates default triggers and channel templates matching the assignment specification"

    def handle(self, *args, **options):
        initial_triggers = [
            {
                "name": "Login",
                "event_key": "login",
                "description": "User signs in on the website",
                "templates": {
                    "whatsapp": {"subject": "", "body": "Welcome back! You logged in successfully."},
                    "email": {"subject": "You logged in successfully", "body": "Hello {name},\n\nYou logged in successfully on our website at {time}.\n\nIf this was not you, please secure your account immediately."},
                    "web_push": {"subject": "Welcome back!", "body": "Welcome back! (browser notification)"}
                }
            },
            {
                "name": "Logout",
                "event_key": "logout",
                "description": "User signs out",
                "templates": {
                    "whatsapp": {"subject": "", "body": "You have logged out safely. See you soon!"},
                    "email": {"subject": "Session ended", "body": "Hi {name},\n\nYou have been logged out from your account."},
                    "web_push": {"subject": "Logged out", "body": "You have logged out of your session."}
                }
            },
            {
                "name": "Not logged in for 1 day",
                "event_key": "not_logged_in_1_day",
                "description": "User has not visited the website for 24 hours",
                "templates": {
                    "whatsapp": {"subject": "", "body": "We missed you today! Check out today's top updates."},
                    "email": {"subject": "We missed you today", "body": "Hi {name},\n\nYou haven't visited in 24 hours. See what is new on your feed!"},
                    "web_push": {"subject": "Daily check-in", "body": "We missed you today! Visit your dashboard."}
                }
            },
            {
                "name": "Not logged in for 1 week",
                "event_key": "not_logged_in_1_week",
                "description": "User has not visited for 7 days",
                "templates": {
                    "whatsapp": {"subject": "", "body": "We miss you, come back!"},
                    "email": {"subject": "It's been a week...", "body": "Hi {name},\n\nIt's been a week since your last visit. Come back to see new updates!"},
                    "web_push": {"subject": "Come visit us again", "body": "Come visit us again"}
                }
            },
            {
                "name": "Password reset",
                "event_key": "password_reset",
                "description": "User asks to reset password",
                "templates": {
                    "whatsapp": {"subject": "", "body": "Your password reset code is: 482910."},
                    "email": {"subject": "Reset your password", "body": "Hello {name},\n\nA password reset was requested. Use this link or code 482910 to reset your password."},
                    "web_push": {"subject": "Password Reset Alert", "body": "Password reset request received for your account."}
                }
            },
            {
                "name": "Order placed",
                "event_key": "order_placed",
                "description": "User completes a purchase",
                "templates": {
                    "whatsapp": {"subject": "", "body": "Order Confirmed! Your order {order_id} ({amount}) is on its way."},
                    "email": {"subject": "Order Confirmed - {order_id}", "body": "Thank you {name}!\n\nYour order {order_id} of {amount} has been received successfully."},
                    "web_push": {"subject": "Order Placed!", "body": "Thank you for your purchase. Order {order_id} confirmed."}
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

        self.stdout.write(self.style.SUCCESS(f"Successfully seeded database! ({created_count} new triggers created, {Trigger.objects.count()} total)"))
