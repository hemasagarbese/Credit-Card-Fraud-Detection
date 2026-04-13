import React from 'react';
import { Settings as SettingsIcon, Save, Bell, Shield, Database, Lock, Key, Server, ShieldCheck, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const Settings = () => {
  const [spikeThreshold, setSpikeThreshold] = React.useState(10.0);
  const [loading, setLoading] = React.useState(false);

  const handleUpdateThreshold = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert('Spike Detection Threshold updated to ' + spikeThreshold + 'x');
    }, 800);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="settings-page">
      <header className="page-header">
        <h1>Institutional Control</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Administrator configuration for the FraudShield network</p>
      </header>

      <div className="settings-grid">
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Shield size={20} color="var(--accent-blue)" />
            <h3 style={{ fontSize: '1.125rem' }}>Detection Parameters</h3>
          </div>
          
          <div className="input-group">
            <label>ML Model Strategy</label>
            <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.05)', fontSize: '0.875rem' }}>
              Random Forest Baseline
            </div>
          </div>

          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label>Unusual Spike Threshold (Multiplier)</label>
            <input 
              type="number" 
              value={spikeThreshold} 
              onChange={(e) => setSpikeThreshold(e.target.value)}
              step="0.5"
              style={{ fontFamily: 'var(--font-mono)' }}
            />
          </div>

          <button onClick={handleUpdateThreshold} className="primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Save size={18} /> {loading ? 'Applying Changes...' : 'Update Global Policy'}
          </button>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <Bell size={20} color="var(--warning)" />
            <h3 style={{ fontSize: '1.125rem' }}>Escalation Alerts</h3>
          </div>

          <div className="input-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label>Email Notification (Tier 1-2)</label>
            <input type="checkbox" defaultChecked style={{ width: 'auto' }} />
          </div>

          <div className="input-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label>Auto-Inform Police (Tier 3)</label>
            <input type="checkbox" defaultChecked disabled style={{ width: 'auto' }} />
          </div>

          <div className="input-group">
            <label>Min Intervention Amount ($)</label>
            <input type="number" defaultValue="500" style={{ fontFamily: 'var(--font-mono)' }} />
          </div>

          <button className="nav-link" style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            Reset Alert Profiles
          </button>
        </div>

        <section className="stat-card" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Key size={20} color="var(--accent-blue)" /> Security API Access Control
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="input-group">
              <label>Institutional API Key</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="password" value="sk_live_51Mxxxxxxxxxxxxxxxx" readOnly style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }} />
                <button className="primary" style={{ padding: '0.5rem 1rem' }}>Rotate</button>
              </div>
            </div>
            <div className="input-group">
              <label>Shared Webhook Secret</label>
              <input type="password" value="whsec_xxxxxxxxxxxxxxxx" readOnly style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <ShieldCheck size={14} color="var(--success)" /> Network handshake verified. All communication encrypted via TLS 1.3.
          </div>
        </section>

        <section className="stat-card" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Server size={20} color="var(--accent-purple)" /> Global Distributed Node Network
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
            <div className="input-group">
              <label>Primary Region</label>
              <select><option>US-EAST-1 (Institutional)</option><option>EU-WEST-1</option></select>
            </div>
            <div className="input-group">
              <label>Cross-Region Sync</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.875rem', padding: '0.75rem 0' }}>
                <Activity size={16} /> Synchronized
              </div>
            </div>
            <div className="input-group">
              <label>Audit Retention Policy</label>
              <select><option>7 Years (Default)</option><option>10 Years</option></select>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default Settings;
