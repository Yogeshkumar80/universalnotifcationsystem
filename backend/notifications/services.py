"""
Notification dispatchers for WhatsApp, Email, and Web Push.
Includes real API integrations (Meta WhatsApp Cloud API, Postmark/Brevo/Resend, OneSignal)
plus automatic graceful Sandbox Simulation mode when API keys are not provided.
"""

import os
import requests
import logging
from .models import NotificationLog

logger = logging.getLogger(__name__)


def send_whatsapp_message(recipient_phone, message_text):
    """
    Sends message using WhatsApp Cloud API (Meta Sandbox)
    API doc: https://developers.facebook.com/docs/whatsapp/cloud-api/
    """
    token = os.getenv('WHATSAPP_ACCESS_TOKEN', '').strip()
    phone_number_id = os.getenv('PHONE_NUMBER_ID', '').strip()
    configured_recipient = os.getenv('WHATSAPP_TEST_RECIPIENT', '').strip()
    target_phone = configured_recipient or str(recipient_phone or '').strip()
    # Meta expects the international number without formatting characters.
    target_phone = ''.join(char for char in target_phone if char.isdigit())

    if not target_phone:
        return {
            "status": "FAILED",
            "details": (
                "WhatsApp recipient is missing. Set WHATSAPP_TEST_RECIPIENT "
                "in backend/.env or provide a recipient phone number."
            )
        }

    # If credentials are provided in .env, make real API call
    if token and phone_number_id:
        url = f"https://graph.facebook.com/v21.0/{phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": target_phone,
            "type": "text",
            "text": {
                "preview_url": False,
                "body": message_text
            }
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code in [200, 201]:
                return {
                    "status": "SENT",
                    "details": f"Live WhatsApp sent to {target_phone}. Response: {response.text}"
                }
            else:
                # Meta error 190 means the bearer token is expired, revoked,
                # or invalid. Avoid returning the full provider response when
                # a concise credential-specific action is available.
                try:
                    error_code = response.json().get("error", {}).get("code")
                except (ValueError, AttributeError):
                    error_code = None

                if response.status_code == 401 or error_code == 190:
                    details = (
                        "Meta rejected WHATSAPP_ACCESS_TOKEN (OAuth error 190). "
                        "Generate a valid WhatsApp Cloud API access token, update "
                        "backend/.env, and restart the Django server."
                    )
                else:
                    details = (
                        f"WhatsApp API error ({response.status_code}): "
                        f"{response.text}"
                    )

                return {"status": "FAILED", "details": details}
        except Exception as e:
            return {
                "status": "FAILED",
                "details": f"WhatsApp connection error: {str(e)}"
            }

    # Fallback: Sandbox Simulation Mode
    return {
        "status": "SIMULATED",
        "details": f"Sandbox simulation: WhatsApp delivered to {target_phone} (Add WHATSAPP_ACCESS_TOKEN & PHONE_NUMBER_ID in .env for live Meta delivery)"
    }


def send_email_message(recipient_email, subject, body_text):
    """
    Sends email via Postmark, Brevo, Resend, or Sandbox Simulation.
    API doc: https://postmarkapp.com/developer
    """
    target_email = recipient_email or "user@example.com"
    postmark_token = os.getenv('POSTMARKAPP_TOKEN', '').strip()
    postmark_from = os.getenv('POSTMARK_FROM_EMAIL', 'notifications@example.com').strip()

    brevo_key = os.getenv('BREVO_API_KEY', '').strip()
    resend_key = os.getenv('RESEND_API_KEY', '').strip()

    # 1. Postmark
    if postmark_token:
        url = "https://api.postmarkapp.com/email"
        headers = {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "X-Postmark-Server-Token": postmark_token
        }
        payload = {
            "From": postmark_from,
            "To": target_email,
            "Subject": subject or "Notification",
            "TextBody": body_text
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                return {
                    "status": "SENT",
                    "details": f"Live Postmark email sent to {target_email}. MessageID: {response.json().get('MessageID')}"
                }
            else:
                return {
                    "status": "FAILED",
                    "details": f"Postmark error ({response.status_code}): {response.text}"
                }
        except Exception as e:
            return {"status": "FAILED", "details": f"Postmark connection error: {str(e)}"}

    # 2. Brevo
    if brevo_key:
        url = "https://api.brevo.com/v3/smtp/email"
        headers = {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "api-key": brevo_key
        }
        payload = {
            "sender": {"email": postmark_from, "name": "Notification System"},
            "to": [{"email": target_email}],
            "subject": subject or "Notification",
            "textContent": body_text
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code in [200, 201]:
                return {"status": "SENT", "details": f"Live Brevo email sent to {target_email}."}
            else:
                return {"status": "FAILED", "details": f"Brevo error ({response.status_code}): {response.text}"}
        except Exception as e:
            return {"status": "FAILED", "details": f"Brevo connection error: {str(e)}"}

    # 3. Resend
    if resend_key:
        url = "https://api.resend.com/emails"
        headers = {
            "Authorization": f"Bearer {resend_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "from": postmark_from or "onboarding@resend.dev",
            "to": [target_email],
            "subject": subject or "Notification",
            "text": body_text
        }
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code in [200, 201]:
                return {"status": "SENT", "details": f"Live Resend email sent to {target_email}."}
            else:
                return {"status": "FAILED", "details": f"Resend error ({response.status_code}): {response.text}"}
        except Exception as e:
            return {"status": "FAILED", "details": f"Resend connection error: {str(e)}"}

    # Fallback: Sandbox Simulation Mode
    return {
        "status": "SIMULATED",
        "details": f"Sandbox simulation: Email '{subject}' delivered to inbox of {target_email} (Add POSTMARKAPP_TOKEN or BREVO_API_KEY in .env for live sending)"
    }


def send_web_push_notification(title, body_text, player_id=None):
    """
    Sends Web Push notification via OneSignal or browser push.
    API doc: https://documentation.onesignal.com/reference/create-notification
    """
    app_id = os.getenv('ONESIGNAL_APP_ID', '').strip()
    rest_key = os.getenv('ONESIGNAL_REST_API_KEY', '').strip()

    if app_id and rest_key:
        url = "https://onesignal.com/api/v1/notifications"
        headers = {
            "Authorization": f"Basic {rest_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "app_id": app_id,
            "included_segments": ["Subscribed Users"],
            "headings": {"en": title or "Web Push Notification"},
            "contents": {"en": body_text},
            "isAnyWeb": True
        }
        if player_id:
            payload["include_player_ids"] = [player_id]

        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                return {
                    "status": "SENT",
                    "details": f"Live Web Push sent via OneSignal. Recipients: {response.json().get('recipients', 1)}"
                }
            else:
                return {
                    "status": "FAILED",
                    "details": f"OneSignal error ({response.status_code}): {response.text}"
                }
        except Exception as e:
            return {"status": "FAILED", "details": f"OneSignal connection error: {str(e)}"}

    # Fallback: Sandbox Simulation Mode
    return {
        "status": "SIMULATED",
        "details": f"Web Push notification '{title}' ready for browser pop-up. (Add ONESIGNAL_APP_ID & ONESIGNAL_REST_API_KEY in .env for live OneSignal broadcast)"
    }


def render_template_string(template_str, context):
    """Simple variable replacement: {name}, {email}, etc."""
    rendered = template_str or ""
    for key, value in context.items():
        rendered = rendered.replace(f"{{{key}}}", str(value))
    return rendered


def dispatch_single_template(template, recipient_info=None, extra_context=None):
    """
    Dispatches a single template (used for 'Test Send' or single channel send).
    """
    context = {
        "name": "Alex Smith",
        "email": "alex@example.com",
        "phone": "",
        "time": "Just now",
        "order_id": "#ORD-8921",
        "amount": "$49.99",
    }
    if extra_context:
        context.update(extra_context)

    recipient_info = recipient_info or {}
    phone = recipient_info.get("phone") or context.get("phone") or ""
    email = recipient_info.get("email") or context.get("email") or "user@example.com"

    rendered_subject = render_template_string(template.subject, context)
    rendered_body = render_template_string(template.body, context)

    channel = template.channel

    if channel == "whatsapp":
        recipient = (
            os.getenv('WHATSAPP_TEST_RECIPIENT', '').strip()
            or phone
        )
        result = send_whatsapp_message(recipient, rendered_body)
    elif channel == "email":
        result = send_email_message(email, rendered_subject, rendered_body)
        recipient = email or "user@example.com"
    elif channel == "web_push":
        result = send_web_push_notification(rendered_subject or "Notification", rendered_body)
        recipient = "Browser Web Push"
    else:
        result = {"status": "FAILED", "details": f"Unknown channel: {channel}"}
        recipient = "Unknown"

    log_entry = NotificationLog.objects.create(
        trigger_name=template.trigger.name,
        channel=channel,
        recipient=recipient,
        subject=rendered_subject,
        message=rendered_body,
        status=result["status"],
        details=result["details"]
    )

    return {
        "channel": channel,
        "recipient": recipient,
        "subject": rendered_subject,
        "message": rendered_body,
        "status": result["status"],
        "details": result["details"],
        "log_id": log_entry.id,
        "created_at": log_entry.created_at.isoformat()
    }


def fire_event_trigger(event_key, user_context=None):
    """
    Fires all active channel templates associated with a trigger event.
    Returns list of outcomes for all active channels.
    """
    from .models import Trigger

    try:
        trigger = Trigger.objects.get(event_key=event_key)
    except Trigger.DoesNotExist:
        return {
            "success": False,
            "error": f"Trigger event '{event_key}' not found.",
            "results": []
        }

    active_templates = trigger.templates.filter(is_active=True)
    results = []

    for template in active_templates:
        outcome = dispatch_single_template(template, extra_context=user_context)
        results.append(outcome)

    return {
        "success": True,
        "trigger": trigger.name,
        "event_key": event_key,
        "total_active_channels": len(results),
        "results": results
    }
