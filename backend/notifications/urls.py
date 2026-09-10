from django.urls import path
from . import views

urlpatterns = [
    # Triggers (Admin Table Rows)
    path('triggers/', views.trigger_list_create, name='trigger-list-create'),
    path('triggers/<int:pk>/', views.trigger_delete, name='trigger-delete'),

    # Templates (Admin Table Cells)
    path('templates/<int:pk>/', views.template_update, name='template-update'),
    path('templates/<int:pk>/toggle/', views.template_toggle, name='template-toggle'),
    path('templates/<int:pk>/test-send/', views.template_test_send, name='template-test-send'),

    # Website Event Triggering (User Actions)
    path('events/fire/', views.fire_event, name='fire-event'),

    # Activity Logs & Seeding
    path('logs/', views.log_list, name='log-list'),
    path('seed/', views.seed_initial_data, name='seed-initial-data'),
]
