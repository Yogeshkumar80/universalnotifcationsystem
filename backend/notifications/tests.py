from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from notifications.models import Trigger, NotificationTemplate, NotificationLog

class NotificationSystemTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Seed initial test trigger
        self.trigger = Trigger.objects.create(
            name="Login",
            event_key="login",
            description="User signs in on the website"
        )
        self.tpl_wa = NotificationTemplate.objects.create(
            trigger=self.trigger,
            channel="whatsapp",
            is_active=True,
            subject="",
            body="Welcome back, {name}!"
        )
        self.tpl_email = NotificationTemplate.objects.create(
            trigger=self.trigger,
            channel="email",
            is_active=True,
            subject="Login Alert",
            body="You logged in at {time}"
        )
        self.tpl_push = NotificationTemplate.objects.create(
            trigger=self.trigger,
            channel="web_push",
            is_active=True,
            subject="Welcome back!",
            body="Pop-up browser notification"
        )

    def test_list_triggers(self):
        """Test retrieving list of triggers with nested templates (Admin Table)"""
        response = self.client.get('/api/triggers/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(len(response.data[0]['templates']), 3)

    def test_create_custom_trigger(self):
        """Test creating a new trigger automatically creates 3 channel templates"""
        response = self.client.post('/api/triggers/', {
            'name': 'Order Placed',
            'description': 'User completes a checkout'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Order Placed')
        self.assertEqual(len(response.data['templates']), 3)

    def test_update_template(self):
        """Test editing a template's subject and body"""
        response = self.client.put(f'/api/templates/{self.tpl_email.id}/', {
            'subject': 'Updated Login Subject',
            'body': 'Updated Body Message'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.tpl_email.refresh_from_db()
        self.assertEqual(self.tpl_email.subject, 'Updated Login Subject')
        self.assertEqual(self.tpl_email.body, 'Updated Body Message')

    def test_toggle_template(self):
        """Test toggling a channel on/off"""
        self.assertTrue(self.tpl_wa.is_active)
        response = self.client.post(f'/api/templates/{self.tpl_wa.id}/toggle/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.tpl_wa.refresh_from_db()
        self.assertFalse(self.tpl_wa.is_active)

    def test_test_send_template(self):
        """Test sending a single template immediately"""
        response = self.client.post(f'/api/templates/{self.tpl_push.id}/test-send/', {
            'name': 'Sammy'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['channel'], 'web_push')
        self.assertIn(response.data['status'], ['SENT', 'SIMULATED'])
        self.assertEqual(NotificationLog.objects.count(), 1)

    def test_fire_event_dispatches_active_channels_only(self):
        """Test firing an event respects on/off toggles"""
        # Turn off email
        self.tpl_email.is_active = False
        self.tpl_email.save()

        response = self.client.post('/api/events/fire/', {
            'event_key': 'login',
            'user': {'name': 'Charlie'}
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        # Active channels should be 2 (whatsapp + web_push, email is skipped)
        self.assertEqual(response.data['total_active_channels'], 2)
        dispatched_channels = [r['channel'] for r in response.data['results']]
        self.assertIn('whatsapp', dispatched_channels)
        self.assertIn('web_push', dispatched_channels)
        self.assertNotIn('email', dispatched_channels)

    def test_audit_logs(self):
        """Test retrieving notification logs"""
        self.client.post(f'/api/templates/{self.tpl_email.id}/test-send/', {}, format='json')
        response = self.client.get('/api/logs/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)
