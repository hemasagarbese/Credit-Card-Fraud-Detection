import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Target, Cpu, BarChart, BookOpen, ChevronRight, Building, ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import CreditCard from '../components/CreditCard';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="home-page">
      <header style={{ textAlign: 'center', marginBottom: '4rem', padding: '4rem 0' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontWeight: '800' }}>FraudShield </h1>
        <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
          Next-generation credit card fraud detection powered by advanced <span style={{ color: '#fff' }}>Random Forest</span> algorithms and real-time behavioral analysis. 
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/dashboard" className="nav-link" style={{ background: 'var(--accent-blue)', color: '#fff', padding: '0.75rem 2rem', fontSize: '1rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Get Started <ArrowRight size={18} />
          </Link>
          <Link to="/about" className="nav-link" style={{ background: 'rgba(255,255,255,0.05)', padding: '0.75rem 2rem', fontSize: '1rem', borderRadius: '0.75rem' }}>
            Documentation
          </Link>
        </div>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '6rem', alignItems: 'center' }}>
        <div>
           <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>Enterprise Security <br/><span style={{ color: 'var(--accent-blue)' }}>Standard Financial Protection</span></h2>
           <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '2rem', lineHeight: 1.7 }}>
             We provide financial institutions with granular tools to monitor and prevent fraudulent activity. Our system offers a comprehensive view of the security landscape with millisecond latency.
           </p>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
             {[
               { icon: Lock, title: '256-bit AES', desc: 'Enterprise grade data encryption at rest and in transit.' },
               { icon: ShieldCheck, title: 'ML Audits', desc: 'Continuous model performance monitoring and bias detection.' }
             ].map(item => (
               <div key={item.title} style={{ display: 'flex', gap: '1rem' }}>
                 <item.icon size={24} color="var(--accent-blue)" />
                 <div><h4 style={{ marginBottom: '0.25rem' }}>{item.title}</h4><p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{item.desc}</p></div>
               </div>
             ))}
           </div>
        </div>
        <div>
          <CreditCard number="**** **** **** 4492" name="CARD HOLDER" type="PLATINUM" expiry="08/29" />
        </div>
      </section>

      <section style={{ marginBottom: '5rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>Project Theme & Overview</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div className="stat-card">
            <Zap size={32} color="var(--warning)" style={{ marginBottom: '1rem' }} />
            <h3>Real-Time Detection</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Processing transactions as they happen. Our WebSocket-based architecture ensures that fraud is detected within milliseconds of occurrence.
            </p>
          </div>
          <div className="stat-card">
            <Target size={32} color="var(--accent-purple)" style={{ marginBottom: '1rem' }} />
            <h3>Precision Analytics</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Beyond simple binary classification, we provide deep risk scoring and behavioral analysis for every financial event.
            </p>
          </div>
          <div className="stat-card">
            <Cpu size={32} color="var(--accent-blue)" style={{ marginBottom: '1rem' }} />
            <h3>Intelligent Verification</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Automated justification workflow for unusual 10× spikes, ensuring legitimate high-value transactions are processed smoothly.
            </p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '5rem' }}>
        <div style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)', padding: '3rem', borderRadius: '2rem', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>Algorithm Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem', maxWidth: '800px' }}>
            Our system implements a robust Random Forest model. It is trained on historical credit transactions and specifically tuned to detect unusual spending spikes.
          </p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <BarChart size={24} color="var(--success)" />
                <h4 style={{ fontSize: '1.25rem' }}>Detection Logic</h4>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { name: 'Random Forest', desc: 'Predicts fraud based on feature sets and behavioral patterns.' },
                  { name: '10× Spike Detection', desc: 'Automatic flagging when spending exceeds 10 times the average.' },
                  { name: 'Customer Verification', desc: 'Direct justification collection from users for high-risk flags.' },
                  { name: 'Escalation Flow', desc: 'Flags repeated unresolved activity for further investigation.' }
                ].map(algo => (
                  <li key={algo.name} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <ChevronRight size={18} color="var(--accent-blue)" style={{ marginTop: '0.2rem' }} />
                    <div>
                      <strong style={{ color: '#fff' }}>{algo.name}:</strong>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{algo.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <BookOpen size={24} color="var(--accent-purple)" />
                <h4 style={{ fontSize: '1.25rem' }}>Implementation Details</h4>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                The core engine uses a single, high-performance Random Forest model optimized for low false positives. 
                System features include:
              </p>
              <ul style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem', listStyle: 'inside disc' }}>
                <li>Spending Ratio analysis (Current vs. Average)</li>
                <li>Real-time WebSocket event streaming</li>
                <li>Stateful justification management</li>
                <li>Automated Escalation triggers</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '5rem', padding: '0 2rem' }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '3rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>Automated Security Enforcement</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem' }}>
          {[
            { 
              tier: 'Tier 1: Intelligent Reminder', 
              count: '1-2 Suspicious Activities', 
              desc: 'Our system identifies micro-patterns of fraud and triggers a soft reminder. This proactive step helps users secure their accounts before threats escalate.', 
              color: 'linear-gradient(135deg, #fef3c7 0%, #fbbf24 100%)', 
              icon: '🛡️',
              theme: '#fbbf24'
            },
            { 
              tier: 'Tier 2: Security Warning', 
              count: '3-5 Suspicious Activities', 
              desc: 'Repeated irregularities lead to a formal warning. The accounts surveillance status is elevated, and transaction limits may be temporarily adjusted.', 
              color: 'linear-gradient(135deg, #ffedd5 0%, #f97316 100%)', 
              icon: '🚨',
              theme: '#f97316'
            },
            { 
              tier: 'Tier 3: Police Intervention', 
              count: '6+ Suspicious Activities', 
              desc: 'Critical threshold breach. Legally mandated automatic informing of the Police. All transaction history is preserved for cyber crime investigation.', 
              color: 'linear-gradient(135deg, #fee2e2 0%, #ef4444 100%)', 
              icon: '👮',
              theme: '#ef4444'
            }
          ].map(item => (
            <div key={item.tier} className="stat-card" style={{ padding: '2.5rem', borderTop: `4px solid ${item.theme}`, background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(20px)', borderRadius: '2rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>{item.icon}</div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#fff' }}>{item.tier}</h3>
              <div style={{ padding: '0.25rem 0.75rem', background: item.color, color: '#000', borderRadius: '1rem', display: 'inline-block', fontSize: '0.75rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                THRESHOLD: {item.count}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <p>© 2026 FraudShield LIVE • Secure. Scalable. Intelligent.</p>
      </footer>
    </motion.div>
  );
};

export default Home;
