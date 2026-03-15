import React, { useEffect, useRef, useState } from 'react';
import { Card } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import WelcomeScreen from './WelcomeScreen';
import TypingIndicator from './TypingIndicator';
import Sidebar from './Sidebar';
import { saveChat, updateChatTitle, createNewChat } from '../services/storageService';

const ChatContainer = ({ messages, setMessages, isLoading, setIsLoading }) => {
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentChatId, setCurrentChatId] = useState(null);

  // Load or create chat on mount
  useEffect(() => {
    const savedChats = JSON.parse(localStorage.getItem('gemtalk_chat_history') || '[]');
    if (savedChats.length > 0) {
      // Load the most recent chat
      const mostRecent = savedChats.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))[0];
      setCurrentChatId(mostRecent.id);
      setMessages(mostRecent.messages || []);
    } else {
      // Create new chat if none exists
      handleNewChat();
    }
  }, []);

  // Save messages when they change
  useEffect(() => {
    if (messages.length > 0 && currentChatId) {
      const chat = {
        id: currentChatId,
        messages: messages,
        lastUpdated: new Date().toISOString()
      };
      saveChat(chat);
      
      // Update title if this is the first user message
      const hasUserMessage = messages.some(m => m.sender === 'user');
      if (hasUserMessage) {
        updateChatTitle(currentChatId, messages);
      }
    }
  }, [messages, currentChatId]);

  const scrollToBottom = () => {
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };

  useEffect(() => {
    const frame = window.requestAnimationFrame(scrollToBottom);
    return () => window.cancelAnimationFrame(frame);
  }, [messages, isLoading]);

  const handleNewChat = () => {
    const newChat = createNewChat();
    setCurrentChatId(newChat.id);
    setMessages([]);
  };

  const handleSelectChat = (chat) => {
    setCurrentChatId(chat.id);
    setMessages(chat.messages || []);
  };

  const handleSuggestionClick = (suggestion) => {
    const event = new CustomEvent('suggestionClick', { detail: suggestion });
    window.dispatchEvent(event);
  };

  const handleClearChat = () => {
    if (currentChatId) {
      if (window.confirm('Clear current conversation?')) {
        setMessages([]);
        const chat = {
          id: currentChatId,
          messages: [],
          lastUpdated: new Date().toISOString(),
          title: 'New Conversation'
        };
        saveChat(chat);
      }
    }
  };

  return (
    <div className="main-content-wrapper">
      <Sidebar 
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <Card className="chat-container border-0 rounded-0 shadow-lg flex-grow-1">
        <Card.Body 
          ref={chatContainerRef}
          className="chat-messages-container d-flex flex-column p-4"
        >
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="flex-grow-1 d-flex align-items-center justify-content-center"
              >
                <WelcomeScreen onSuggestionClick={handleSuggestionClick} />
              </motion.div>
            ) : (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="messages-wrapper"
              >
                {messages.map((message, index) => (
                  <ChatMessage 
                    key={message.id || index} 
                    message={message}
                    isLast={index === messages.length - 1}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </Card.Body>
        
        <Card.Footer className="chat-input-footer bg-white border-0 p-3">
          <ChatInput 
            messages={messages}  // Pass messages to ChatInput
            setMessages={setMessages} 
            setIsLoading={setIsLoading}
            isLoading={isLoading}
            onClearChat={handleClearChat}
            currentChatId={currentChatId}
          />
        </Card.Footer>
      </Card>
    </div>
  );
};

export default ChatContainer;