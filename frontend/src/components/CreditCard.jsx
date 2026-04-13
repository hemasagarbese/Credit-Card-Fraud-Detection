import React from 'react';
import { motion } from 'framer-motion';

const CreditCard = ({ number, name, expiry, type = "VISA" }) => {
  return (
    <motion.div 
      className="banking-card"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
    >
      <div className="card-mesh" />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div className="card-chip" />
        <div style={{ fontStyle: 'italic', fontWeight: 'bold', fontSize: '1.2rem', opacity: 0.8 }}>{type}</div>
      </div>
      
      <div className="card-number">
        {number || "**** **** **** 8842"}
      </div>
      
      <div className="card-flex">
        <div>
          <div className="card-label">Card Holder</div>
          <div className="card-value">{name || "CARD HOLDER"}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="card-label">Expires</div>
          <div className="card-value">{expiry || "12/28"}</div>
        </div>
      </div>
    </motion.div>
  );
};

export default CreditCard;
