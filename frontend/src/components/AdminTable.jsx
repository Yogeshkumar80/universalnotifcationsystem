import React, { useState } from 'react';
import { 
  MessageSquare, 
  Mail, 
  Bell, 
  Send, 
  Edit3, 
  Plus, 
  Trash2, 
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function AdminTable({ 
  triggers, 
  onEditTemplate, 
  onToggleTemplate, 
  onTestSend, 
  onDeleteTrigger, 
  onOpenNewTriggerModal,
  onSeedDefaults,
  loading 
}) {
  const [testingId, setTestingId] = useState(null);

  const handleTestClick = async (template) => {
    setTestingId(template.id);
    try {
      await onTestSend(template);
    } finally {
      setTestingId(null);
    }
  };

  const getTemplateForChannel = (trigger, channelName) => {
    return trigger.templates?.find((t) => t.channel === channelName) || null;
  };

  return (
    <div className="matrix-card">
      <div className="matrix-card-header">
        <div>
          <div className="matrix-title">
            <span>Notification Admin Matrix (Single Screen)</span>
          </div>
          <p className="matrix-description">
            Row = Trigger event | Column = Channel | Cell = Template, On/Off toggle, and Test send
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={onSeedDefaults}
            title="Pre-populate or restore standard PDF triggers"
          >
            <RotateCcw size={14} />
            Reset Defaults
          </button>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={onOpenNewTriggerModal}
            id="add-trigger-btn"
          >
            <Plus size={14} />
            Add Trigger
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="matrix-table">
          <thead>
            <tr>
              <th className="col-trigger">Trigger Event</th>
              <th className="col-channel">
                <span className="channel-badge channel-whatsapp">
                  <MessageSquare size={13} />
                  WhatsApp
                </span>
              </th>
              <th className="col-channel">
                <span className="channel-badge channel-email">
                  <Mail size={13} />
                  Email
                </span>
              </th>
              <th className="col-channel">
                <span className="channel-badge channel-webpush">
                  <Bell size={13} />
                  Web Push
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {triggers.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty-state">
                  No triggers configured yet. Click "Reset Defaults" or "Add Trigger" to get started.
                </td>
              </tr>
            ) : (
              triggers.map((trigger) => {
                const waTemplate = getTemplateForChannel(trigger, 'whatsapp');
                const emailTemplate = getTemplateForChannel(trigger, 'email');
                const pushTemplate = getTemplateForChannel(trigger, 'web_push');

                return (
                  <tr key={trigger.id} className="matrix-row">
                    {/* Trigger Information Cell */}
                    <td className="trigger-cell">
                      <div className="trigger-name">{trigger.name}</div>
                      <span className="trigger-event-key">key: {trigger.event_key}</span>
                      <div className="trigger-desc">
                        {trigger.description || 'When condition is met on website'}
                      </div>
                      {/* Allow deleting custom triggers */}
                      {!['login', 'logout', 'not_logged_in_1_day', 'not_logged_in_1_week'].includes(trigger.event_key) && (
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ marginTop: '10px', padding: '3px 7px', fontSize: '0.72rem' }}
                          onClick={() => onDeleteTrigger(trigger.id, trigger.name)}
                          title="Delete custom trigger"
                        >
                          <Trash2 size={12} />
                          Remove
                        </button>
                      )}
                    </td>

                    {/* WhatsApp Template Cell */}
                    <td className="template-cell">
                      {waTemplate ? (
                        <div className={`template-card ${!waTemplate.is_active ? 'inactive' : ''}`}>
                          <div className="template-card-header">
                            <span className={`status-pill ${waTemplate.is_active ? 'on' : 'off'}`}>
                              {waTemplate.is_active ? 'ON' : 'OFF'}
                            </span>
                            <label className="switch" title="Toggle WhatsApp on/off">
                              <input
                                type="checkbox"
                                checked={waTemplate.is_active}
                                onChange={() => onToggleTemplate(waTemplate.id)}
                              />
                              <span className="slider"></span>
                            </label>
                          </div>

                          <div className="template-preview" title={waTemplate.body}>
                            {waTemplate.body || '(No message body)'}
                          </div>

                          <div className="template-actions">
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => onEditTemplate(waTemplate)}
                              title="Edit WhatsApp template"
                            >
                              <Edit3 size={13} />
                              Edit
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => handleTestClick(waTemplate)}
                              disabled={testingId === waTemplate.id}
                              title="Test send to WhatsApp"
                            >
                              <Send size={13} />
                              {testingId === waTemplate.id ? 'Sending...' : 'Test send'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="template-card inactive">
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No template</span>
                        </div>
                      )}
                    </td>

                    {/* Email Template Cell */}
                    <td className="template-cell">
                      {emailTemplate ? (
                        <div className={`template-card ${!emailTemplate.is_active ? 'inactive' : ''}`}>
                          <div className="template-card-header">
                            <span className={`status-pill ${emailTemplate.is_active ? 'on' : 'off'}`}>
                              {emailTemplate.is_active ? 'ON' : 'OFF'}
                            </span>
                            <label className="switch" title="Toggle Email on/off">
                              <input
                                type="checkbox"
                                checked={emailTemplate.is_active}
                                onChange={() => onToggleTemplate(emailTemplate.id)}
                              />
                              <span className="slider"></span>
                            </label>
                          </div>

                          <div className="template-preview" title={emailTemplate.body}>
                            {emailTemplate.subject && (
                              <div className="template-subject-preview">
                                Subj: {emailTemplate.subject}
                              </div>
                            )}
                            {emailTemplate.body || '(No message body)'}
                          </div>

                          <div className="template-actions">
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => onEditTemplate(emailTemplate)}
                              title="Edit Email template"
                            >
                              <Edit3 size={13} />
                              Edit
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => handleTestClick(emailTemplate)}
                              disabled={testingId === emailTemplate.id}
                              title="Test send to Email"
                            >
                              <Send size={13} />
                              {testingId === emailTemplate.id ? 'Sending...' : 'Test send'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="template-card inactive">
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No template</span>
                        </div>
                      )}
                    </td>

                    {/* Web Push Template Cell */}
                    <td className="template-cell">
                      {pushTemplate ? (
                        <div className={`template-card ${!pushTemplate.is_active ? 'inactive' : ''}`}>
                          <div className="template-card-header">
                            <span className={`status-pill ${pushTemplate.is_active ? 'on' : 'off'}`}>
                              {pushTemplate.is_active ? 'ON' : 'OFF'}
                            </span>
                            <label className="switch" title="Toggle Web Push on/off">
                              <input
                                type="checkbox"
                                checked={pushTemplate.is_active}
                                onChange={() => onToggleTemplate(pushTemplate.id)}
                              />
                              <span className="slider"></span>
                            </label>
                          </div>

                          <div className="template-preview" title={pushTemplate.body}>
                            {pushTemplate.subject && (
                              <div className="template-subject-preview">
                                Title: {pushTemplate.subject}
                              </div>
                            )}
                            {pushTemplate.body || '(No message body)'}
                          </div>

                          <div className="template-actions">
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => onEditTemplate(pushTemplate)}
                              title="Edit Web Push template"
                            >
                              <Edit3 size={13} />
                              Edit
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => handleTestClick(pushTemplate)}
                              disabled={testingId === pushTemplate.id}
                              title="Test send to Web Push"
                            >
                              <Send size={13} />
                              {testingId === pushTemplate.id ? 'Sending...' : 'Test send'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="template-card inactive">
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No template</span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
