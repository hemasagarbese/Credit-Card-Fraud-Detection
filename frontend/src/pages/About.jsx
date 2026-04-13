import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Cpu, Code, BookOpen, Bell, ShieldAlert, Lock, Database, Search, Activity, Globe, Zap, CreditCard as CardIcon, Server } from 'lucide-react';
import CreditCard from '../components/CreditCard';

const About = () => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="about-page">
      <header className="page-header">
        <h1>Technical Architecture</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Institutional security framework and machine learning specifications</p>
      </header>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '4rem', marginBottom: '6rem', alignItems: 'center' }}>
        <div>
          <CreditCard number="**** **** **** 9921" name="SECURITY TOKEN" type="ENCRYPTED" expiry="XX/XX" />
          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="security-seal"><ShieldCheck size={14}/> FIPS 140-2 Compliant</div>
            <div className="security-seal" style={{ borderColor: 'var(--accent-purple)', color: 'var(--accent-purple)', background: 'rgba(139, 92, 246, 0.1)' }}><Lock size={14}/> AES-256 Encryption</div>
          </div>
        </div>
        <div>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '2rem', fontFamily: 'var(--font-display)' }}>Technical Trust <br/><span style={{ color: 'var(--accent-blue)' }}>Architecture</span></h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.8, marginBottom: '2rem' }}>
            Our system is built on a "Privacy by Design" framework. Every transaction ID is tokenized before being processed by the ML engine, ensuring zero-exposure of sensitive customer data while maintaining 99.9% detection accuracy.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
               <Server size={20} color="var(--accent-blue)" style={{ marginBottom: '1rem' }} />
               <h4 style={{ marginBottom: '0.5rem' }}>Edge Processing</h4>
               <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Low-latency detection at the point of transaction.</p>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
               <Database size={20} color="var(--accent-purple)" style={{ marginBottom: '1rem' }} />
               <h4 style={{ marginBottom: '0.5rem' }}>Secure Ledger</h4>
               <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Immutable audit logs for all security interventions.</p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '6rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '3rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>Security Enforcement Framework</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2.5rem' }}>
          {[
            { title: 'Detection', desc: 'Continuous stream monitoring for ML-flagged fraud and 10× spending surges.', color: 'var(--accent-blue)' },
            { title: 'Verification', desc: 'Stateful workflow collecting justificatory reason codes for unusual transactions.', color: 'var(--warning)' },
            { title: 'Escalation', desc: 'Automatic progression to High-Risk and Police Notified status based on fraud frequency.', color: 'var(--danger)' }
          ].map((step, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: step.color, marginBottom: '0.5rem', letterSpacing: '2px' }}>PHASE 0{i+1}</div>
              <h4 style={{ marginBottom: '1rem', color: '#fff', fontSize: '1.25rem' }}>{step.title}</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', marginBottom: '6rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Cpu size={24} color="var(--accent-blue)" />
            <h3 style={{ fontSize: '1.25rem' }}>ML Engine Intelligence</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.9375rem' }}>
            Powered by a Random Forest algorithm specifically tuned with ratio features to detect unusual spending spikes. 
            The model evaluates transaction parameters against historical norms to identify risks.
          </p>
        </div>

        <div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Code size={24} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.25rem' }}>Integrated Tech Stack</h3>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {['FastAPI', 'Python', 'React', 'Vite', 'WebSockets', 'Framer Motion', 'Tailwind Base'].map(tech => (
              <span key={tech} style={{ padding: '0.25rem 0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{tech}</span>
            ))}
          </div>
        </div>
      </section>

      <div style={{ padding: '2.5rem', background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1), transparent)', borderRadius: '2rem', border: '1px solid rgba(239, 68, 68, 0.1)', marginBottom: '4rem' }}>
        <h4 style={{ color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={20} color="var(--danger)" /> Legal Compliance: Police Notification Protocol
        </h4>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          The Tier 3 "Cyber Crime" status (triggered at 6+ unresolved fraudulent events) activates an automated institutional reporting protocol. 
          The system preserves immutable transaction logs, geo-location data, and justification history for electronic submission to law enforcement agencies.
        </p>
      </div>
    </motion.div>
  );
};

export default About;
