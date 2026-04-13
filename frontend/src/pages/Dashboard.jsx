import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Activity, CreditCard as CardIcon, Zap, ArrowUpRight, Lock, ShieldCheck } from 'lucide-react';
import { LineChart, Line, Tooltip, ResponsiveContainer } from 'recharts';
import CreditCard from '../components/CreditCard';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ total_transactions: 0, fraud_count: 0, fraud_rate: 0 });
  const [isConnected, setIsConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [eventLog, setEventLog] = useState([{ time: new Date().toLocaleTimeString(), msg: 'System Initialized', type: 'info' }]);
  const [toasts, setToasts] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${wsProtocol}//${window.location.host}/ws`);
    socket.onopen = () => {
      setIsConnected(true);
      setEventLog(prev => [{ time: new Date().toLocaleTimeString(), msg: 'WebSocket Connected', type: 'success' }, ...prev].slice(0, 10));
    };
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setEventLog(prev => [{ time: new Date().toLocaleTimeString(), msg: `TX-${data.transaction.id.slice(0, 6)}: RF Prediction ${data.is_fraud ? 'FRAUD' : 'GENUINE'}`, type: data.is_fraud ? 'danger' : 'info' }, ...prev].slice(0, 10));
      setTransactions(prev => [data, ...prev].slice(0, 50));
      if (data.is_fraud) {
        setStats(prev => ({
          ...prev,
          fraud_count: prev.fraud_count + 1,
          total_transactions: prev.total_transactions + 1,
          fraud_rate: ((prev.fraud_count + 1) / (prev.total_transactions + 1)) * 100
        }));
        setAlerts(prev => [data, ...prev].slice(0, 5));
      } else {
        setStats(prev => ({
          ...prev,
          total_transactions: prev.total_transactions + 1,
          fraud_rate: (prev.fraud_count / (prev.total_transactions + 1)) * 100
        }));
      }

      if (data.tier_msg && data.tier_status !== 'Clear') {
        const toastId = Date.now();
        setToasts(prev => [...prev, {
          id: toastId,
          msg: data.tier_msg,
          status: data.tier_status,
          acc: data.transaction.account
        }]);
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== toastId));
        }, 5000);
      }
    };
    socket.onclose = () => setIsConnected(false);
    return () => socket.close();
  }, []);

  const submitJustification = async () => {
    if (!selectedTx || !reason) return;
    try {
      const resp = await fetch('http://localhost:8000/api/justification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction_id: selectedTx.transaction.id, reason })
      });
      const data = await resp.json();
      if (data.status === 'success') {
        setTransactions(prev => prev.map(t =>
          t.transaction.id === selectedTx.transaction.id
            ? { ...t, status: 'Genuine', is_fraud: false, is_pending: false }
            : t
        ));
        setSelectedTx(null);
        setReason('');
      }
    } catch (err) {
      console.error("Error submitting justification:", err);
    }
  };

  const formatUSD = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <header>
        <div>
          <h1>System Overview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Live transaction monitoring and risk assessment</p>
        </div>
        <div className="status-badge">
          <div className={`status-dot ${isConnected ? 'active' : 'inactive'}`} />
          {isConnected ? 'System Live' : 'Connecting...'}
        </div>
      </header>

      <div className="stats-grid">
        {[
          { label: 'Total Transactions', value: stats.total_transactions, icon: Activity, color: 'var(--accent-blue)' },
          { label: 'Fraudulent Detected', value: stats.fraud_count, icon: ShieldAlert, color: 'var(--danger)' },
          { label: 'Fraud Rate', value: `${stats.fraud_rate.toFixed(2)}%`, icon: Zap, color: 'var(--warning)' },
          { label: 'System Uptime', value: '99.9%', icon: ArrowUpRight, color: 'var(--success)' }
        ].map((item, i) => (
          <motion.div key={item.label} className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <item.icon size={20} color={item.color} style={{ marginBottom: '1rem' }} />
            <div className="stat-label">{item.label}</div>
            <div className="stat-value">{item.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="stream-container">
          <div className="stream-header">
            <h3>Transaction Stream</h3>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Auto-updating...</span>
          </div>
          <div className="stream-list">
            <AnimatePresence initial={false}>
              {transactions.map((tx, i) => (
                <motion.div key={tx.transaction.id + i} className={`tx-item ${tx.is_fraud ? (tx.status === 'Pending Justification' ? 'pending' : (tx.is_escalated ? 'escalated' : 'fraud')) : ''}`} initial={{ opacity: 0, height: 0, marginBottom: 0 }} animate={{ opacity: 1, height: 'auto', marginBottom: '1rem' }} exit={{ opacity: 0 }} layout>
                  <div className="tx-main">
                    <div className="tx-icon">
                      {tx.is_fraud ? <ShieldAlert size={20} color={tx.is_escalated ? "var(--accent-purple)" : "var(--danger)"} /> : <CardIcon size={20} color="var(--text-secondary)" />}
                    </div>
                    <div className="tx-details">
                      <h4>{tx.transaction.id}</h4>
                      <p>{tx.transaction.card_type} • {tx.transaction.domain} • {tx.transaction.date} {tx.transaction.time}</p>
                      {tx.tier_msg && (
                        <div className={`tier-alert-box tier-${tx.tier_status.toLowerCase().replace(' ', '-')}`}>
                          {tx.tier_msg}
                        </div>
                      )}
                      {tx.status === 'Pending Justification' && (
                        <button
                          onClick={() => setSelectedTx(tx)}
                          style={{ marginTop: '0.5rem', background: 'var(--warning)', color: '#000', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 'bold' }}
                        >
                          Provide Justification
                        </button>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="tx-amount">{formatUSD(tx.transaction.amount)}</div>
                    <span className={`tx-status status-${tx.status.toLowerCase().replace(' ', '-')}`}>{tx.status}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        <section className="alerts-panel">
          <div style={{ marginBottom: '2rem' }}>
            <CreditCard
              number={transactions[0]?.transaction.id ? `**** **** **** ${transactions[0].transaction.id.slice(-4)}` : "**** **** **** 8842"}
              name="CARD HOLDER"
              type={transactions[0]?.transaction.card_type || "VISA"}
            />
          </div>

          <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1rem', borderRadius: '1rem', border: '1px solid rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="status-ring">
              <ShieldCheck size={20} color="var(--success)" />
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--success)' }}>ENCRYPTION ACTIVE</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>256-bit SSL Protection Enabled</div>
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Activity size={14} color="var(--accent-blue)" /> Security Event Log
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {eventLog.map((log, i) => (
                <div key={i} style={{ fontSize: '0.7rem', color: log.type === 'danger' ? 'var(--danger)' : 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{log.msg}</span>
                  <span style={{ opacity: 0.5 }}>{log.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '2rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '1rem' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>Model Confidence Trend</h4>
            <div style={{ height: '100px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={transactions.map((t, idx) => ({ idx, prob: t.probability })).reverse()}>
                  <Line type="monotone" dataKey="prob" stroke="var(--accent-purple)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {selectedTx && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.div
              className="modal-card"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              style={{ background: 'var(--card-bg)', padding: '2rem', borderRadius: '1rem', width: '400px', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <h3>Transaction Verification</h3>
              <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>
                Please provide a valid reason for the transaction of <strong>{formatUSD(selectedTx.transaction.amount)}</strong>.
              </p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter justification..."
                style={{ width: '100%', height: '100px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', padding: '0.5rem', marginBottom: '1rem' }}
              />
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={submitJustification} className="nav-link" style={{ flex: 1, background: 'var(--success)', color: '#000' }}>Submit</button>
                <button onClick={() => setSelectedTx(null)} className="nav-link" style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="toast-container">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              className={`toast-item ${t.status.toLowerCase().replace(' ', '-')}`}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              layout
            >
              <div className="toast-icon" style={{ background: t.status === 'Police Notified' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 191, 36, 0.2)' }}>
                <ShieldAlert size={20} color={t.status === 'Police Notified' ? '#ef4444' : '#fbbf24'} />
              </div>
              <div className="toast-content">
                <h5>{t.status.toUpperCase()}</h5>
                <p>Acc: {t.acc.slice(0, 4)}*** - {t.msg}</p>
              </div>
              <motion.div
                className="toast-progress"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 5, ease: 'linear' }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Dashboard;
