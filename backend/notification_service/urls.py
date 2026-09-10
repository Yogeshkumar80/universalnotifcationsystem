from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def root_health_view(request):
    return JsonResponse({
        "service": "Notification System API",
        "status": "online",
        "version": "1.0.0",
        "channels": ["WhatsApp Cloud API", "Email (Postmark/Brevo/Resend)", "Web Push"],
        "endpoints": {
            "triggers": "/api/triggers/",
            "events_fire": "/api/events/fire/",
            "activity_logs": "/api/logs/",
            "seed_defaults": "/api/seed/",
            "admin": "/admin/"
        }
    })

urlpatterns = [
    path('', root_health_view, name='root-health'),
    path('admin/', admin.site.urls),
    path('api/', include('notifications.urls')),
]
