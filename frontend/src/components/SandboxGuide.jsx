import React from 'react';
import { HelpCircle, BookOpen, Key, CheckCircle, Smartphone, Mail, Bell } from 'lucide-react';

export default function SandboxGuide() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Task D Explanation Card */}
      <div className="sim-card">
        <div className="sim-card-title">
          <BookOpen size={18} className="text-primary" />
          <span>Core Concepts & Interview Answers (Task D)</span>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '10px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: '#818cf8', marginBottom: '6px', fontSize: '0.92rem' }}>1. What is a Trigger?</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              A trigger is an event, condition, or state change occurring on the website that initiates an automated notification flow.
            </p>
            <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#cbd5e1' }}>
              <strong>3 Examples:</strong>
              <ul style={{ paddingLeft: '18px', marginTop: '4px' }}>
                <li><strong>User Inactivity (1 week):</strong> Re-engage a user who hasn't logged in for 7 days.</li>
                <li><strong>Order Placed:</strong> Instantly confirm a customer's purchase with receipts and tracking.</li>
                <li><strong>Password Reset:</strong> Security notification when a credential change is requested.</li>
              </ul>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: '#818cf8', marginBottom: '6px', fontSize: '0.92rem' }}>2. What are the 3 Channels?</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              The communication mediums through which notifications reach the recipient:
            </p>
            <div style={{ marginTop: '8px', fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div><strong style={{ color: 'var(--whatsapp)' }}>WhatsApp:</strong> High-priority direct messaging via WhatsApp Cloud API.</div>
              <div><strong style={{ color: 'var(--email)' }}>Email:</strong> Transactional emails delivered to user's inbox via Postmark / Brevo / Resend.</div>
              <div><strong style={{ color: 'var(--webpush)' }}>Web Push:</strong> Direct browser pop-up notifications on desktop / laptop browsers.</div>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: '#818cf8', marginBottom: '6px', fontSize: '0.92rem' }}>3. Why Admin Panel over Provider Dashboards?</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Single Source of Truth: Instead of having staff log into Meta Facebook Business Manager, Postmark, and OneSignal separately:
            </p>
            <ul style={{ paddingLeft: '18px', marginTop: '6px', fontSize: '0.78rem', color: '#cbd5e1' }}>
              <li>Unified administration on one screen without context switching.</li>
              <li>Centralized control of on/off toggles across all channels per event.</li>
              <li>Consistent dynamic variable interpolation ({`{name}`}, {`{order_id}`}).</li>
              <li>Audit logging in one unified database.</li>
            </ul>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h4 style={{ color: '#818cf8', marginBottom: '6px', fontSize: '0.92rem' }}>4. What is Web Push?</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Web Push allows websites to send native desktop/laptop notifications to a user's browser via the W3C Push API and Service Workers, even when the user isn't actively looking at the tab.
            </p>
            <p style={{ marginTop: '6px', fontSize: '0.78rem', color: '#cbd5e1' }}>
              Note: Mobile app push (APNs/FCM for native mobile apps) is skipped; this system targets standard browser Web Push only.
            </p>
          </div>
        </div>
      </div>

      {/* Sandbox & Production Credentials Setup Guide */}
      <div className="sim-card">
        <div className="sim-card-title">
          <Key size={18} className="text-primary" />
          <span>API Credentials & Sandbox Configuration Guide</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          The backend runs in <strong>Sandbox Simulation Mode</strong> automatically out of the box so you can test all features without accounts. When you're ready to connect live provider sandboxes, populate <code>backend/.env</code>:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginTop: '10px' }}>
          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--whatsapp)', fontWeight: 'bold', fontSize: '0.86rem', marginBottom: '8px' }}>
              <Smartphone size={16} /> WhatsApp Cloud API
            </div>
            <ol style={{ fontSize: '0.78rem', paddingLeft: '16px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              <li>Create free account at <code>developers.facebook.com</code>.</li>
              <li>Add WhatsApp product &rarr; API Setup.</li>
              <li>Add test phone number to authorized recipient list.</li>
              <li>Add to <code>.env</code>: <code>WHATSAPP_ACCESS_TOKEN</code> and <code>PHONE_NUMBER_ID</code>.</li>
            </ol>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--email)', fontWeight: 'bold', fontSize: '0.86rem', marginBottom: '8px' }}>
              <Mail size={16} /> Email (Postmark / Brevo / Resend)
            </div>
            <ol style={{ fontSize: '0.78rem', paddingLeft: '16px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              <li>Sign up at <code>postmarkapp.com</code> (100 free emails/mo) or <code>brevo.com</code> (300/day).</li>
              <li>Verify your sender email address.</li>
              <li>Add to <code>.env</code>: <code>POSTMARKAPP_TOKEN</code> and <code>POSTMARK_FROM_EMAIL</code>.</li>
            </ol>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--webpush)', fontWeight: 'bold', fontSize: '0.86rem', marginBottom: '8px' }}>
              <Bell size={16} /> Web Push (OneSignal / Browser)
            </div>
            <ol style={{ fontSize: '0.78rem', paddingLeft: '16px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              <li>Sign up at <code>onesignal.com</code> (free).</li>
              <li>Create a Web Push app (skip iOS/Android).</li>
              <li>Add to <code>.env</code>: <code>ONESIGNAL_APP_ID</code> and <code>ONESIGNAL_REST_API_KEY</code>.</li>
              <li>Also supported natively in browser via the "Subscribe" button above!</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
