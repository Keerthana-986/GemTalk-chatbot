import React from 'react';
import { motion } from 'framer-motion';
import { Robot } from 'react-bootstrap-icons';

const TypingIndicator = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="d-flex justify-content-start mb-3"
    >
      <div className="typing-indicator-wrapper d-flex align-items-start">
        <div className="avatar-circle ai-avatar me-3">
          <Robot size={24} />
        </div>
        <div className="typing-bubble bg-light rounded-4 p-3 shadow-sm">
          <div className="typing-dots">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
          <span className="visually-hidden">AI is typing...</span>
        </div>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;