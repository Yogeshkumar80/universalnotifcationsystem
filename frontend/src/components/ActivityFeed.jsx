import React from 'react';
import { MessageSquare, Mail, Bell, RefreshCw, CheckCircle2, Info, Clock } from 'lucide-react';

export default function ActivityFeed({ logs, onRefresh, loading }) {
  const getChannelIcon = (channel) => {
    switch (channel) {
      case 'whatsapp':
        return <MessageSquare size={16} color="var(--whatsapp)" />;
      case 'email':
        return <Mail size={16} color="var(--email)" />;
      case 'web_push':
        return <Bell size={16} color="var(--webpush)" />;
      default:
        return <Info size={16} />;
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="activity-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700' }}>Notification Activity & Delivery Feed</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Real-time audit log of all test sends and website trigger dispatches
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh Feed
        </button>
      </div>

      <div className="activity-list">
        {logs.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <Clock size={24} style={{ opacity: 0.3, marginBottom: '6px' }} />
            <div>No activity logged yet. Test-send a template or trigger a website event above!</div>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="activity-item">
              <div 
                className="activity-icon"
                style={{ 
                  background: log.channel === 'whatsapp' ? 'var(--whatsapp-bg)' :
                              log.channel === 'email' ? 'var(--email-bg)' : 'var(--webpush-bg)'
                }}
              >
                {getChannelIcon(log.channel)}
              </div>

              <div className="activity-content">
                <div className="activity-meta">
                  <span className="activity-title">
                    {log.trigger_name} via <strong style={{ textTransform: 'uppercase', color: 'var(--text-primary)' }}>{log.channel.replace('_', ' ')}</strong>
                  </span>
                  <span className="activity-time">{formatTime(log.created_at)}</span>
                </div>

                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '4px' }}>
                  <strong>To:</strong> {log.recipient} {log.subject && ` | Subj: ${log.subject}`}
                </div>

                <div className="activity-details">
                  "{log.message}"
                </div>

                <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span 
                    className="status-pill" 
                    style={{
                      fontSize: '0.68rem',
                      background: log.status === 'SENT' ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.15)',
                      color: log.status === 'SENT' ? '#10b981' : '#818cf8',
                    }}
                  >
                    {log.status === 'SENT' ? 'Live API Sent' : 'Sandbox Simulated'}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {log.details}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
