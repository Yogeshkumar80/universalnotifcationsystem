import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function WebPushBanner() {
  const [permission, setPermission] = useState('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications.');
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm === 'granted') {
        new Notification('Browser Web Push Enabled!', {
          body: 'You will now receive instant pop-up notifications when triggers fire.',
          icon: 'https://cdn-icons-png.flaticon.com/512/3602/3602145.png'
        });
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
  };

  return (
    <div className="notice-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Bell size={20} className="text-webpush" style={{ color: 'var(--webpush)' }} />
        <div className="notice-text">
          <strong className="notice-highlight">Web Push Channel (Browser Only):</strong>{' '}
          {permission === 'granted' ? (
            <span>Browser push subscription is <span style={{ color: '#10b981', fontWeight: 'bold' }}>ACTIVE</span>. Pop-up notifications will display directly on your screen!</span>
          ) : permission === 'denied' ? (
            <span style={{ color: '#f87171' }}>Notifications blocked in browser settings. Please allow notifications in site settings.</span>
          ) : (
            <span>Subscribe in your browser to receive real desktop pop-ups whenever Web Push triggers fire.</span>
          )}
        </div>
      </div>

      <div>
        {permission === 'granted' ? (
          <div className="channel-badge channel-webpush" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} /> Subscribed in Browser
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={requestPermission} id="subscribe-push-btn">
            <Bell size={13} />
            Subscribe in Browser
          </button>
        )}
      </div>
    </div>
  );
}
