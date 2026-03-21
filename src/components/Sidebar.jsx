import React, { useState, useEffect } from 'react';
import { Button, Form, ListGroup, Badge } from 'react-bootstrap';
import { 
  ChatDots, 
  Plus, 
  Search, 
  Trash, 
  Clock, 
  ChevronLeft,
  ChevronRight,
  XCircle
} from 'react-bootstrap-icons';
import { motion, AnimatePresence } from 'framer-motion';
import { getChats, deleteChat, searchChats } from '../services/storageService';

const Sidebar = ({ currentChatId, onSelectChat, onNewChat, isOpen, onToggle }) => {
  const [chats, setChats] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [filteredChats, setFilteredChats] = useState([]);

  // Load chats on component mount
  useEffect(() => {
    loadChats();
  }, []);

  // Update filtered chats when search query or chats change
  useEffect(() => {
    if (searchQuery && searchQuery.trim()) {
      const results = searchChats(searchQuery);
      setFilteredChats(results);
    } else {
      setFilteredChats(chats);
    }
  }, [searchQuery, chats]);

  const loadChats = () => {
    const loadedChats = getChats();
    // Sort by last updated (newest first)
    loadedChats.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
    setChats(loadedChats);
    setFilteredChats(loadedChats);
  };

  // Handle new chat creation
  const handleNewChat = () => {
    onNewChat();
    // Small delay to allow new chat to be created
    setTimeout(loadChats, 100);
  };

  // Handle chat selection
  const handleSelectChat = (chat) => {
    onSelectChat(chat);
    if (window.innerWidth <= 768) {
      onToggle(); // Close sidebar on mobile after selection
    }
  };

  // Handle delete button click
  const handleDeleteClick = (e, chatId) => {
    e.stopPropagation();
    e.preventDefault();
    setShowDeleteConfirm(chatId);
  };

  // Confirm delete
  const confirmDelete = (e, chatId) => {
    e.stopPropagation();
    e.preventDefault();
    deleteChat(chatId);
    loadChats();
    setShowDeleteConfirm(null);
    
    // If current chat is deleted, create new chat
    if (currentChatId === chatId) {
      onNewChat();
    }
  };

  // Cancel delete
  const cancelDelete = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setShowDeleteConfirm(null);
  };

  // Format date for display
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } else if (date.toDateString() === yesterday.toDateString()) {
        return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
      }
    } catch (error) {
      return 'Unknown date';
    }
  };

  return (
    <motion.div 
      className={`sidebar ${isOpen ? 'open' : 'closed'}`}
      initial={false}
      animate={{ width: isOpen ? 300 : 60 }}
      transition={{ duration: 0.3 }}
    >
      <div className="sidebar-header d-flex align-items-center justify-content-between p-3">
        {isOpen ? (
          <>
            <h5 className="mb-0 fw-bold text-white">Chat History</h5>
            <Button 
              variant="link" 
              className="toggle-btn p-0"
              onClick={onToggle}
              title="Close sidebar"
            >
              <ChevronLeft size={20} />
            </Button>
          </>
        ) : (
          <Button 
            variant="link" 
            className="toggle-btn p-0 mx-auto"
            onClick={onToggle}
            title="Open sidebar"
          >
            <ChevronRight size={20} />
          </Button>
        )}
      </div>

      {isOpen && (
        <>
          <div className="sidebar-actions p-3">
            {/* New Chat Button */}
            <Button 
              variant="primary" 
              className="new-chat-btn w-100 mb-3 d-flex align-items-center justify-content-center"
              onClick={handleNewChat}
            >
              <Plus size={18} className="me-2" />
              New Chat
            </Button>

            {/* Search Input */}
            <div className="search-wrapper mb-3">
              <Form.Group className="position-relative">
                <Form.Control
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input pe-5"
                />
                <Search className="search-icon position-absolute top-50 translate-middle-y" />
                {searchQuery && (
                  <Button
                    variant="link"
                    className="clear-search position-absolute top-50 translate-middle-y"
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                  >
                    <XCircle size={16} />
                  </Button>
                )}
              </Form.Group>
              
              {/* Search Results Count */}
              {searchQuery && (
                <div className="search-results-count small text-muted mt-2">
                  Found {filteredChats.length} {filteredChats.length === 1 ? 'conversation' : 'conversations'}
                </div>
              )}
            </div>
          </div>

          {/* Chat List */}
          <div className="chat-list-container" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            {filteredChats.length === 0 ? (
              <div className="empty-history text-center p-4">
                <ChatDots size={40} className="text-muted mb-2" />
                <p className="text-muted mb-1">
                  {searchQuery ? 'No matching conversations' : 'No conversations yet'}
                </p>
                <small className="text-muted">
                  {searchQuery ? 'Try a different search term' : 'Start a new chat to begin'}
                </small>
              </div>
            ) : (
              <ListGroup variant="flush" className="chat-list">
                <AnimatePresence>
                  {filteredChats.map((chat) => (
                    <motion.div
                      key={chat.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ListGroup.Item
                        action
                        active={currentChatId === chat.id}
                        onClick={() => handleSelectChat(chat)}
                        className="chat-list-item d-flex align-items-start p-3"
                      >
                        <div className="chat-item-content flex-grow-1">
                          <div className="d-flex align-items-center mb-1">
                            <ChatDots size={16} className="me-2 text-primary" />
                            <span className="chat-title fw-medium">
                              {chat.title || 'New Conversation'}
                            </span>
                            {chat.messages?.length > 0 && (
                              <Badge bg="secondary" className="ms-2 message-count">
                                {chat.messages.length}
                              </Badge>
                            )}
                          </div>
                          <div className="d-flex align-items-center small text-muted">
                            <Clock size={12} className="me-1" />
                            <span>{formatDate(chat.lastUpdated)}</span>
                          </div>
                          
                          {/* Last message preview */}
                          {chat.messages && chat.messages.length > 0 && (
                            <div className="last-message-preview small text-muted mt-1">
                              {chat.messages[chat.messages.length - 1].text.substring(0, 40)}
                              {chat.messages[chat.messages.length - 1].text.length > 40 ? '...' : ''}
                            </div>
                          )}
                        </div>
                        
                        {/* Delete confirmation or button - Always visible */}
                        {showDeleteConfirm === chat.id ? (
                          <div className="delete-confirm d-flex" style={{ gap: '5px' }}>
                            <button
                              className="confirm-btn"
                              onClick={(e) => confirmDelete(e, chat.id)}
                              title="Confirm delete"
                              style={{ 
                                background: '#dc3545', 
                                color: 'white',
                                width: '28px',
                                height: '28px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '14px',
                                border: 'none',
                                fontWeight: 'bold',
                                transition: 'all 0.2s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                            >
                              ✓
                            </button>
                            <button
                              className="cancel-btn"
                              onClick={cancelDelete}
                              title="Cancel"
                              style={{ 
                                background: '#6c757d', 
                                color: 'white',
                                width: '28px',
                                height: '28px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '14px',
                                border: 'none',
                                fontWeight: 'bold',
                                transition: 'all 0.2s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                            >
                              ✗
                            </button>
                          </div>
                        ) : (
                          <button
                            className="delete-chat-btn"
                            onClick={(e) => handleDeleteClick(e, chat.id)}
                            title="Delete chat"
                            style={{ 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '32px',
                              height: '32px',
                              borderRadius: '6px',
                              border: 'none',
                              background: 'rgba(220, 53, 69, 0.1)',
                              color: '#dc3545',
                              transition: 'all 0.2s ease',
                              fontSize: '16px'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.background = '#dc3545';
                              e.target.style.color = 'white';
                              e.target.style.transform = 'scale(1.05)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = 'rgba(220, 53, 69, 0.1)';
                              e.target.style.color = '#dc3545';
                              e.target.style.transform = 'scale(1)';
                            }}
                          >
                            <Trash size={16} />
                          </button>
                        )}
                      </ListGroup.Item>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </ListGroup>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default Sidebar;