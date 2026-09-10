import React, { useState, useEffect } from 'react';
import { X, Save, Sparkles } from 'lucide-react';

export default function TemplateModal({ isOpen, onClose, template, onSave }) {
  if (!isOpen || !template) return null;

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (template) {
      setSubject(template.subject || '');
      setBody(template.body || '');
      setIsActive(template.is_active ?? true);
    }
  }, [template]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(template.id, {
        subject,
        body,
        is_active: isActive,
      });
      onClose();
    } catch (err) {
      alert('Failed to save template: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const insertVariable = (varName) => {
    setBody((prev) => prev + ` {${varName}}`);
  };

  const channelLabel = {
    whatsapp: 'WhatsApp',
    email: 'Email',
    web_push: 'Web Push',
  }[template.channel] || template.channel;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <span>Edit Template</span>
            <span className={`channel-badge channel-${template.channel.replace('_', '')}`}>
              {channelLabel}
            </span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Trigger Event</label>
              <input
                type="text"
                className="form-input"
                value={template.trigger_name || ''}
                disabled
                style={{ opacity: 0.7, cursor: 'not-allowed' }}
              />
            </div>

            {/* Email and Web Push use subject/title */}
            {template.channel !== 'whatsapp' && (
              <div className="form-group">
                <label className="form-label">
                  {template.channel === 'email' ? 'Email Subject Line' : 'Web Push Notification Title'}
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={template.channel === 'email' ? 'e.g. Welcome back!' : 'e.g. System Alert'}
                  required={template.channel === 'email'}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Message Body / Template Content</label>
              <textarea
                className="form-textarea"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter notification message here..."
                required
              />
              <div>
                <span className="form-label" style={{ fontSize: '0.74rem' }}>
                  Click to insert dynamic placeholder:
                </span>
                <div className="var-chips">
                  {['name', 'email', 'time', 'order_id', 'amount'].map((v) => (
                    <span
                      key={v}
                      className="var-chip"
                      onClick={() => insertVariable(v)}
                      title={`Insert {${v}}`}
                    >
                      +{`{${v}}`}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div className="form-label">Channel Status</div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Enable or disable this channel for this trigger
                </span>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Template'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
