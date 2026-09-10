import React, { useState } from 'react';
import { 
  LogIn, 
  LogOut, 
  Clock, 
  Calendar, 
  KeyRound, 
  ShoppingBag, 
  User, 
  Play, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';

export default function UserSimulator({ onFireEvent, loading }) {
  const [userName, setUserName] = useState('Alex Smith');
  const [userEmail, setUserEmail] = useState('alex@example.com');
  const [userPhone, setUserPhone] = useState('+1 555-019-2834');
  const [lastOutcome, setLastOutcome] = useState(null);
  const [firingKey, setFiringKey] = useState(null);

  const handleAction = async (eventKey, label) => {
    setFiringKey(eventKey);
    try {
      const result = await onFireEvent(eventKey, {
        name: userName,
        email: userEmail,
        phone: userPhone,
        time: new Date().toLocaleTimeString(),
        order_id: '#ORD-' + Math.floor(1000 + Math.random() * 9000),
        amount: '$' + (19.99 + Math.floor(Math.random() * 80)).toFixed(2),
      });
      setLastOutcome({ label, ...result });
    } catch (err) {
      alert('Event firing failed: ' + err.message);
    } finally {
      setFiringKey(null);
    }
  };

  return (
    <div className="simulator-grid">
      {/* Website Simulator Controls */}
      <div className="sim-card">
        <div className="sim-card-title">
          <Play size={18} className="text-primary" />
          <span>Website Event Simulator (User Actions)</span>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Click any user event below to simulate actions on the website. The system will look up active channel templates in your Admin Matrix and dispatch notifications!
        </p>

        <div className="sim-btn-grid">
          <button
            className="btn btn-secondary"
            onClick={() => handleAction('login', 'User Signs In (Login)')}
            disabled={firingKey !== null}
            id="sim-login-btn"
          >
            <LogIn size={15} style={{ color: '#22c55e' }} />
            {firingKey === 'login' ? 'Firing...' : 'User Login'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleAction('logout', 'User Signs Out (Logout)')}
            disabled={firingKey !== null}
            id="sim-logout-btn"
          >
            <LogOut size={15} style={{ color: '#f87171' }} />
            {firingKey === 'logout' ? 'Firing...' : 'User Logout'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleAction('not_logged_in_1_day', 'Inactive for 24 Hours')}
            disabled={firingKey !== null}
          >
            <Clock size={15} style={{ color: '#38bdf8' }} />
            {firingKey === 'not_logged_in_1_day' ? 'Firing...' : 'Away 24 Hours'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleAction('not_logged_in_1_week', 'Inactive for 7 Days')}
            disabled={firingKey !== null}
          >
            <Calendar size={15} style={{ color: '#a855f7' }} />
            {firingKey === 'not_logged_in_1_week' ? 'Firing...' : 'Away 7 Days'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleAction('password_reset', 'Reset Password Request')}
            disabled={firingKey !== null}
          >
            <KeyRound size={15} style={{ color: '#fbbf24' }} />
            {firingKey === 'password_reset' ? 'Firing...' : 'Password Reset'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => handleAction('order_placed', 'Purchase Completed')}
            disabled={firingKey !== null}
          >
            <ShoppingBag size={15} style={{ color: '#ec4899' }} />
            {firingKey === 'order_placed' ? 'Firing...' : 'Order Placed ($)'}
          </button>
        </div>

        {/* User Context */}
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: 'var(--radius-sm)', marginTop: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
            <User size={13} />
            <span>Simulated Recipient Context</span>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="form-input"
              style={{ flex: 1, minWidth: '110px', fontSize: '0.78rem', padding: '6px 8px' }}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Name"
            />
            <input
              type="email"
              className="form-input"
              style={{ flex: 1, minWidth: '140px', fontSize: '0.78rem', padding: '6px 8px' }}
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              placeholder="Email"
            />
          </div>
        </div>
      </div>

      {/* Outcome / Feedback Card */}
      <div className="sim-card">
        <div className="sim-card-title">
          <CheckCircle size={18} style={{ color: 'var(--success)' }} />
          <span>Last Trigger Dispatch Result</span>
        </div>

        {lastOutcome ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
              <strong>Event:</strong> {lastOutcome.label}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <strong>Active Channels Dispatched:</strong> {lastOutcome.total_active_channels}
            </div>

            {lastOutcome.results?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                {lastOutcome.results.map((res, idx) => (
                  <div 
                    key={idx} 
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      borderLeft: `3px solid ${
                        res.channel === 'whatsapp' ? 'var(--whatsapp)' :
                        res.channel === 'email' ? 'var(--email)' : 'var(--webpush)'
                      }`,
                      fontSize: '0.8rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                      <strong style={{ textTransform: 'uppercase' }}>{res.channel.replace('_', ' ')}</strong>
                      <span className="status-pill on" style={{ fontSize: '0.68rem' }}>{res.status}</span>
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>{res.message}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '16px', background: 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-sm)', color: '#fca5a5', fontSize: '0.82rem' }}>
                All channel toggles for this trigger are currently turned OFF in the admin table. No notifications were sent.
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
            <AlertCircle size={28} style={{ opacity: 0.4, marginBottom: '8px' }} />
            No events fired yet in this session. Click any button on the left to fire a trigger!
          </div>
        )}
      </div>
    </div>
  );
}
