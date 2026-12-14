import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Layers, 
  BookOpen, 
  Activity, 
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { api } from './services/api';
import AdminTable from './components/AdminTable';
import TemplateModal from './components/TemplateModal';
import NewTriggerModal from './components/NewTriggerModal';
import UserSimulator from './components/UserSimulator';
import ActivityFeed from './components/ActivityFeed';
import WebPushBanner from './components/WebPushBanner';
import SandboxGuide from './components/SandboxGuide';

export default function App() {
  const [triggers, setTriggers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('admin'); // 'admin' or 'guide'
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [isNewTriggerModalOpen, setIsNewTriggerModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const showBrowserNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title || 'Web Push Alert', {
          body: body || 'You have a new notification.',
          icon: 'https://cdn-icons-png.flaticon.com/512/3602/3602145.png'
        });
      } catch (e) {
        console.warn('Native notification pop-up blocked by browser:', e);
      }
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      let triggerData = await api.getTriggers();
      if (!triggerData || triggerData.length === 0) {
        // Auto-seed defaults if database is fresh
        await api.seedDefaults();
        triggerData = await api.getTriggers();
      }
      setTriggers(triggerData || []);

      const logData = await api.getLogs();
      setLogs(logData || []);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      addToast('Backend connection pending or offline. Make sure backend is running.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 1. Toggle Template Active State
  const handleToggleTemplate = async (templateId) => {
    try {
      const updated = await api.toggleTemplate(templateId);
      // Update local state smoothly
      setTriggers((prev) =>
        prev.map((trig) => ({
          ...trig,
          templates: trig.templates.map((tpl) =>
            tpl.id === templateId ? { ...tpl, is_active: updated.is_active } : tpl
          ),
        }))
      );
      addToast(updated.message, 'info');
    } catch (err) {
      addToast('Error toggling channel: ' + err.message, 'error');
    }
  };

  // 2. Save Template Edits
  const handleSaveTemplate = async (templateId, payload) => {
    const updated = await api.updateTemplate(templateId, payload);
    setTriggers((prev) =>
      prev.map((trig) => ({
        ...trig,
        templates: trig.templates.map((tpl) =>
          tpl.id === templateId ? { ...tpl, ...updated } : tpl
        ),
      }))
    );
    addToast('Template updated successfully!', 'success');
  };

  // 3. Test Send Template
  const handleTestSend = async (template) => {
    try {
      const result = await api.testSendTemplate(template.id);
      addToast(`Test sent via ${template.channel.toUpperCase()}! Status: ${result.status}`, 'success');

      // If it is Web Push, trigger browser desktop notification
      if (template.channel === 'web_push') {
        showBrowserNotification(result.subject || 'Test Web Push', result.message);
      }

      // Refresh activity log
      const updatedLogs = await api.getLogs();
      setLogs(updatedLogs || []);
      return result;
    } catch (err) {
      addToast('Test send failed: ' + err.message, 'error');
      throw err;
    }
  };

  // 4. Fire Website Event (Simulator)
  const handleFireEvent = async (eventKey, userContext) => {
    try {
      const outcome = await api.fireEvent(eventKey, userContext);
      addToast(`Event '${outcome.trigger}' fired! Dispatched to ${outcome.total_active_channels} channels.`, 'success');

      // Pop-up any active Web Push notifications
      if (outcome.results) {
        outcome.results.forEach((res) => {
          if (res.channel === 'web_push') {
            showBrowserNotification(res.subject || `${outcome.trigger} Alert`, res.message);
          }
        });
      }

      // Refresh activity log
      const updatedLogs = await api.getLogs();
      setLogs(updatedLogs || []);
      return outcome;
    } catch (err) {
      addToast('Failed to fire event: ' + err.message, 'error');
      throw err;
    }
  };

  // 5. Add Custom Trigger
  const handleAddTrigger = async (name, description) => {
    const created = await api.createTrigger(name, description);
    setTriggers((prev) => [...prev, created]);
    addToast(`Trigger '${created.name}' created with 3 channel cells!`, 'success');
  };

  // 6. Delete Trigger
  const handleDeleteTrigger = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete trigger '${name}'?`)) return;
    try {
      await api.deleteTrigger(id);
      setTriggers((prev) => prev.filter((t) => t.id !== id));
      addToast(`Trigger '${name}' deleted`, 'info');
    } catch (err) {
      addToast('Failed to delete: ' + err.message, 'error');
    }
  };

  // 7. Seed Defaults
  const handleSeedDefaults = async () => {
    try {
      await api.seedDefaults();
      const updatedTriggers = await api.getTriggers();
      setTriggers(updatedTriggers || []);
      addToast('Standard triggers and templates restored to defaults!', 'success');
    } catch (err) {
      addToast('Failed to seed: ' + err.message, 'error');
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-icon">
            <Bell size={24} color="#ffffff" />
          </div>
          <div>
            <h1 className="brand-title">Universal Notification System</h1>
            <p className="brand-subtitle">
              Manage WhatsApp, Email & Web Push from a unified single-screen matrix
            </p>
          </div>
        </div>

        <div className="header-controls">
          <div className="nav-tabs">
            <button
              className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
            >
              <Layers size={16} />
              Admin Matrix & Simulator
            </button>
            <button
              className={`nav-tab ${activeTab === 'guide' ? 'active' : ''}`}
              onClick={() => setActiveTab('guide')}
            >
              <BookOpen size={16} />
              Concepts & Setup Guide
            </button>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            onClick={loadData}
            title="Refresh everything from backend"
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      {/* Web Push Subscription Bar */}
      <WebPushBanner />

      {activeTab === 'admin' ? (
        <>
          {/* Main 1-Screen Admin Matrix Table */}
          <AdminTable
            triggers={triggers}
            onEditTemplate={(tpl) => setEditingTemplate(tpl)}
            onToggleTemplate={handleToggleTemplate}
            onTestSend={handleTestSend}
            onDeleteTrigger={handleDeleteTrigger}
            onOpenNewTriggerModal={() => setIsNewTriggerModalOpen(true)}
            onSeedDefaults={handleSeedDefaults}
            loading={loading}
          />

          {/* Website Event Simulator (Fires Triggers) */}
          <UserSimulator
            onFireEvent={handleFireEvent}
            loading={loading}
          />

          {/* Real-time Activity Feed */}
          <ActivityFeed
            logs={logs}
            onRefresh={async () => {
              const updated = await api.getLogs();
              setLogs(updated || []);
            }}
            loading={loading}
          />
        </>
      ) : (
        /* Conceptual Answers & Setup Documentation */
        <SandboxGuide />
      )}

      {/* Template Edit Modal */}
      <TemplateModal
        isOpen={editingTemplate !== null}
        template={editingTemplate}
        onClose={() => setEditingTemplate(null)}
        onSave={handleSaveTemplate}
      />

      {/* New Trigger Modal */}
      <NewTriggerModal
        isOpen={isNewTriggerModalOpen}
        onClose={() => setIsNewTriggerModalOpen(false)}
        onAdd={handleAddTrigger}
      />

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.type === 'success' ? (
              <CheckCircle size={18} color="var(--success)" />
            ) : toast.type === 'error' ? (
              <AlertCircle size={18} color="var(--danger)" />
            ) : (
              <Info size={18} color="var(--accent-primary)" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
