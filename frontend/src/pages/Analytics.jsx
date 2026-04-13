import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, ArrowUpRight, ArrowDownRight, ShieldAlert, Activity, CreditCard as CardIcon, Zap, Info, ShieldCheck, Lock, Globe } from 'lucide-react';
import CreditCard from '../components/CreditCard';

const Analytics = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRow, setSelectedRow] = useState(null);
  
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/history');
        if (!response.ok) throw new Error('Failed to fetch data');
        const historyData = await response.json();
        setData(historyData);
        setFilteredData(historyData);
      } catch (err) {
        console.error("Error fetching history:", err);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    let result = data;
    if (searchTerm) {
      result = result.filter(item => 
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.accountNumber.includes(searchTerm) ||
        item.customerCity.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (statusFilter !== 'All') {
      result = result.filter(item => item.status === statusFilter);
    }
    setFilteredData(result);
  }, [searchTerm, statusFilter, data]);

  const handleExport = () => {
    const headers = ['Transaction ID', 'Date', 'Time', 'Amount', 'Status', 'Risk %'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => `${row.id},${row.date},${row.time},${row.amount},${row.status},${row.risk}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `fraud_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatUSD = (amount) => `$${parseFloat(amount).toFixed(2)}`;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="analytics-page">
      <header className="page-header">
        <h1>Historical Analytics</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Deep dive into transaction patterns and model performance</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Volume (24h)</div>
          <div className="stat-value">$124,502</div>
          <p style={{ color: 'var(--success)', fontSize: '0.75rem', marginTop: '0.5rem' }}><ArrowUpRight size={12} /> +12.5% from yesterday</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">Detection Accuracy</div>
          <div className="stat-value">98.4%</div>
          <p style={{ color: 'var(--success)', fontSize: '0.75rem', marginTop: '0.5rem' }}><ArrowUpRight size={12} /> +0.2% improvement</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">False Positives</div>
          <div className="stat-value">1.2%</div>
          <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.5rem' }}><ArrowDownRight size={12} /> -0.5% decrease</p>
        </div>
      </div>

      <div className="data-table-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={16} />
            <input 
              type="text" 
              placeholder="Search ID, Account, or City..." 
              style={{ paddingLeft: '2.5rem' }} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '0.4rem 1rem', background: '#1a1a1a', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}
            >
              {['All', 'Verified', 'Fraudulent', 'Pending Justification', 'Escalated', 'Genuine'].map(s => (
                <option key={s} value={s} style={{ background: '#1a1a1a', color: '#fff' }}>{s}</option>
              ))}
            </select>
            <button className="nav-link" onClick={handleExport} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Timestamp</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Risk Score</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((row) => (
              <tr key={row.id}>
                <td style={{ fontWeight: 600 }}>{row.id}</td>
                <td>{row.date} <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{row.time}</span></td>
                <td>${row.amount}</td>
                <td>
                  <span className={`tx-status status-${row.status.toLowerCase().replace(' ', '-')}`}>
                    {row.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ flex: 1, height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', width: '60px' }}>
                      <div style={{ width: `${row.risk}%`, height: '100%', background: parseFloat(row.risk) > 70 ? 'var(--danger)' : 'var(--success)', borderRadius: '2px' }} />
                    </div>
                    {row.risk}%
                  </div>
                </td>
                <td>
                  <button 
                    onClick={() => setSelectedRow(row)}
                    style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {selectedRow && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => setSelectedRow(null)}
          >
            <motion.div 
              className="modal-card"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{ background: 'var(--card-bg)', padding: '2rem', borderRadius: '1rem', width: '600px', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <h2 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>Transaction Details</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Account Number</label>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedRow.accountNumber}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>CVV</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.cvv}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Age / Gender</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.customerAge} / {selectedRow.gender}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Marital Status</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.maritalStatus}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Card Details</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.cardColour} {selectedRow.cardType}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Domain</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.domain}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Amount</label>
                  <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-blue)' }}>${selectedRow.amount}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Avg Spending</label>
                  <p style={{ fontSize: '0.875rem' }}>${selectedRow.averageSpending}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Status</label>
                  <p><span className={`tx-status status-${selectedRow.status.toLowerCase().replace(' ', '-')}`} style={{ padding: '2px 6px', fontSize: '0.65rem' }}>{selectedRow.status}</span></p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>City</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.customerCity}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Date</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.date}</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Time</label>
                  <p style={{ fontSize: '0.875rem' }}>{selectedRow.time}</p>
                </div>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                 <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                   This transaction was analyzed for fraudulent activity. Historical spending patterns suggest this transaction is consistent with user behavior.
                 </p>
                 <button onClick={() => setSelectedRow(null)} className="nav-link" style={{ width: '100%', justifyContent: 'center', background: 'var(--accent-blue)', color: '#fff' }}>Close Details</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Analytics;
