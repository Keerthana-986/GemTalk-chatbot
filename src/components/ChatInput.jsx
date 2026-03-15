import React, { useState, useEffect } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { SendFill, Trash, EmojiSmile } from 'react-bootstrap-icons';
import { sendMessageToGemini } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';

const ChatInput = ({ messages, setMessages, setIsLoading, isLoading, onClearChat, currentChatId }) => {
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    const handleSuggestion = (e) => {
      setInputText(e.detail);
    };
    window.addEventListener('suggestionClick', handleSuggestion);
    return () => window.removeEventListener('suggestionClick', handleSuggestion);
  }, []);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    
    if (!inputText.trim() || isLoading) return;

    const userMessage = inputText.trim();
    setInputText('');
    setError('');

    // Create user message object
    const userMessageObj = {
      id: Date.now(),
      text: userMessage,
      sender: 'user',
      timestamp: new Date()
    };
    
    // Update messages with user message
    const updatedMessages = [...messages, userMessageObj];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Send ALL previous messages for context (excluding the current one we just added)
      // We use messages (before update) as conversation history
      const conversationHistory = messages; // All previous messages
      
      console.log('Sending with history length:', conversationHistory.length); // Debug
      
      const aiResponse = await sendMessageToGemini(userMessage, conversationHistory);
      
      // Create AI message object
      const aiMessageObj = {
        id: Date.now() + 1,
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date()
      };
      
      // Add AI response to messages
      setMessages(prev => [...prev, aiMessageObj]);
      
    } catch (err) {
      console.error('Error details:', err);
      setError(err.message || 'Failed to get response. Please try again.');
      
      // Add error message
      const errorMessageObj = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'ai',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessageObj]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChatWithConfirm = () => {
    if (window.confirm('Clear current conversation?')) {
      onClearChat();
    }
  };

  const emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '💡', '📝', '💻', '🤔', '👋', '🙏', '⭐', '✅'];

  return (
    <div className="chat-input-wrapper">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-3"
          >
            <Alert variant="danger" onClose={() => setError('')} dismissible className="rounded-3">
              {error}
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
      
      <Form onSubmit={handleSendMessage}>
        <div className={`input-group-wrapper ${isFocused ? 'focused' : ''}`}>
          {/* Delete Button */}
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              variant="outline-secondary"
              onClick={handleClearChatWithConfirm}
              disabled={isLoading}
              className="action-btn clear-btn"
              type="button"
              title="Clear chat"
            >
              <Trash size={18} />
            </Button>
          </motion.div>

          {/* Emoji Picker Button */}
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              variant="outline-secondary"
              className="action-btn emoji-btn"
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              title="Add emoji"
            >
              <EmojiSmile size={18} />
            </Button>
          </motion.div>

          {/* Text Input */}
          <Form.Control
            as="textarea"
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message here..."
            disabled={isLoading}
            className="chat-input-field"
            style={{ resize: 'none' }}
          />

          {/* Send Button */}
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={inputText.trim() ? {
              scale: [1, 1.2, 1],
              rotate: [0, 15, -15, 0]
            } : {}}
            transition={{ duration: 0.5 }}
          >
            <Button
              variant="primary"
              onClick={handleSendMessage}
              disabled={!inputText.trim() || isLoading}
              className="send-btn"
              type="submit"
              title="Send message"
            >
              {isLoading ? (
                <div className="spinner-border spinner-border-sm" role="status">
                  <span className="visually-hidden">Sending...</span>
                </div>
              ) : (
                <SendFill size={18} />
              )}
            </Button>
          </motion.div>
        </div>
      </Form>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojiPicker && (
          <motion.div 
            className="emoji-picker p-3 mt-2 rounded-3 shadow-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="d-flex gap-2 flex-wrap">
              {emojis.map((emoji, idx) => (
                <motion.span
                  key={idx}
                  className="emoji-item"
                  whileHover={{ scale: 1.5 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={() => {
                    setInputText(prev => prev + emoji);
                    setShowEmojiPicker(false);
                  }}
                  style={{ cursor: 'pointer', fontSize: '1.5rem' }}
                >
                  {emoji}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="input-footer text-center mt-3">
        <motion.small
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="d-inline-block"
        >
          <span className="brand-highlight">GemTalk</span> • AI Assistant
        </motion.small>
      </div>
    </div>
  );
};

export default ChatInput;