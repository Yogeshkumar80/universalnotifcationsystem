import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

export default function NewTriggerModal({ isOpen, onClose, onAdd }) {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      await onAdd(name.trim(), description.trim());
      setName('');
      setDescription('');
      onClose();
    } catch (err) {
      alert('Failed to add trigger: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            <Plus size={20} className="text-primary" />
            <span>Add New Website Trigger</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Trigger Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Item Added to Wishlist, Subscription Renewed"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">When it fires (Description)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. User adds an item to their saved wishlist"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Note: A new row will be created in the Admin Matrix table with ready-to-edit WhatsApp, Email, and Web Push templates automatically generated for you.
            </p>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={16} />
              {saving ? 'Creating...' : 'Create Trigger'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
